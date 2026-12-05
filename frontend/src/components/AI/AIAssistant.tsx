import { useState } from "react";
import {
    BookOpenText,
    ClipboardCheck,
    FileText,
    MessageSquareReply,
    Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { apiErrorMessage, timeAgo } from "../../lib/format";
import { useAiJob } from "../../hooks/useAiJob";
import type { AIGeneration } from "../../types/AIGeneration";
import type { ClosureReport } from "../../types/Knowledge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { useToast } from "../ui/Toast";

interface Props {
    ticketId: string;
    generations: AIGeneration[];
    reloadGenerations: () => Promise<void>;
    onUseReply: (reply: string) => void;
}

const latest = (list: AIGeneration[], type: string) =>
    list
        .filter((g) => g.type === type)
        .sort((a, b) => b.id - a.id)[0];

function Section({
    title,
    icon,
    action,
    children,
}: {
    title: string;
    icon: React.ReactNode;
    action: React.ReactNode;
    children?: React.ReactNode;
}) {
    return (
        <div className="border-b border-line py-5 first:pt-0 last:border-0 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                    {icon}
                    {title}
                </h3>
                {action}
            </div>
            {children && <div className="mt-3">{children}</div>}
        </div>
    );
}

function Fields({ items }: { items: [string, string | undefined][] }) {
    return (
        <dl className="space-y-3 text-sm">
            {items.map(([label, value]) => (
                <div key={label}>
                    <dt className="font-medium text-muted">{label}</dt>
                    <dd className="mt-0.5 whitespace-pre-wrap">{value || "—"}</dd>
                </div>
            ))}
        </dl>
    );
}

export default function AIAssistant({
    ticketId,
    generations,
    reloadGenerations,
    onUseReply,
}: Props) {
    const toast = useToast();
    const [reply, setReply] = useState<string | null>(null);
    const [report, setReport] = useState<ClosureReport | null>(null);
    const [busy, setBusy] = useState<"reply" | "report" | "summary" | "article" | null>(null);

    const summaryJob = useAiJob(ticketId, "summary", generations, reloadGenerations);
    const articleJob = useAiJob(ticketId, "knowledge_article", generations, reloadGenerations);

    const summary = latest(
        generations.filter((g) => g.status === "completed"),
        "summary",
    );
    const article = latest(
        generations.filter((g) => g.status === "completed"),
        "knowledge_article",
    );
    const lastFailed = generations
        .filter((g) => g.status === "failed")
        .sort((a, b) => b.id - a.id)[0];

    async function run<T>(
        key: NonNullable<typeof busy>,
        request: () => Promise<T>,
        onDone: (value: T) => void,
        fallback: string,
    ) {
        setBusy(key);
        try {
            onDone(await request());
        } catch (error) {
            toast.error(apiErrorMessage(error, fallback));
        } finally {
            setBusy(null);
        }
    }

    const summaryWaiting = summaryJob.phase === "waiting" || busy === "summary";
    const articleWaiting = articleJob.phase === "waiting" || busy === "article";

    return (
        <Card
            title="Assistente de IA"
            icon={<Sparkles className="size-4 text-brand" />}
        >
            <Section
                title="Resumo do chamado"
                icon={<FileText className="size-4 text-muted" />}
                action={
                    <Button
                        size="sm"
                        loading={summaryWaiting}
                        onClick={() =>
                            run(
                                "summary",
                                () => api.get(`/tickets/${ticketId}/summary`),
                                () => summaryJob.start(),
                                "Não foi possível pedir o resumo.",
                            )
                        }
                    >
                        {summary ? "Gerar de novo" : "Gerar resumo"}
                    </Button>
                }
            >
                {summaryWaiting ? (
                    <p className="text-sm text-muted">
                        Na fila de processamento. Isso pode levar alguns
                        segundos.
                    </p>
                ) : summaryJob.phase === "timeout" ? (
                    <p className="text-sm text-danger">
                        O resumo demorou demais. Confira se o worker da fila
                        (php artisan queue:work) está rodando.
                    </p>
                ) : summary ? (
                    <>
                        <p className="max-w-prose whitespace-pre-wrap text-sm">
                            {summary.result?.summary}
                        </p>
                        <p className="mt-2 text-xs text-muted">
                            Gerado {timeAgo(summary.created_at)}
                        </p>
                    </>
                ) : (
                    <p className="text-sm text-muted">
                        Condensa a descrição e os comentários em poucas linhas.
                    </p>
                )}
            </Section>

            <Section
                title="Resposta sugerida"
                icon={<MessageSquareReply className="size-4 text-muted" />}
                action={
                    <Button
                        size="sm"
                        loading={busy === "reply"}
                        onClick={() =>
                            run(
                                "reply",
                                () =>
                                    api.get<{ reply: string }>(
                                        `/tickets/${ticketId}/suggest-reply`,
                                    ),
                                (r) => setReply(r.data.reply),
                                "Não foi possível sugerir uma resposta.",
                            )
                        }
                    >
                        {reply ? "Sugerir outra" : "Sugerir resposta"}
                    </Button>
                }
            >
                {reply ? (
                    <>
                        <p className="max-w-prose rounded-md bg-surface-2 p-3 text-sm whitespace-pre-wrap">
                            {reply}
                        </p>
                        <Button
                            size="sm"
                            className="mt-3"
                            onClick={() => onUseReply(reply)}
                        >
                            Usar como comentário
                        </Button>
                    </>
                ) : (
                    <p className="text-sm text-muted">
                        Rascunho de resposta para o agente revisar antes de
                        enviar.
                    </p>
                )}
            </Section>

            <Section
                title="Relatório de encerramento"
                icon={<ClipboardCheck className="size-4 text-muted" />}
                action={
                    <Button
                        size="sm"
                        loading={busy === "report"}
                        onClick={() =>
                            run(
                                "report",
                                () =>
                                    api.get<{ report: ClosureReport }>(
                                        `/tickets/${ticketId}/closure-report`,
                                    ),
                                (r) => setReport(r.data.report),
                                "Não foi possível gerar o relatório.",
                            )
                        }
                    >
                        {report ? "Gerar de novo" : "Gerar relatório"}
                    </Button>
                }
            >
                {report ? (
                    <Fields
                        items={[
                            ["Resumo do incidente", report.incident_summary],
                            ["Causa raiz", report.root_cause],
                            ["Solução aplicada", report.solution],
                            ["Lições aprendidas", report.lessons_learned],
                        ]}
                    />
                ) : (
                    <p className="text-sm text-muted">
                        Causa raiz, solução e lições aprendidas, para fechar o
                        chamado.
                    </p>
                )}
            </Section>

            <Section
                title="Artigo de conhecimento"
                icon={<BookOpenText className="size-4 text-muted" />}
                action={
                    <Button
                        size="sm"
                        loading={articleWaiting}
                        onClick={() =>
                            run(
                                "article",
                                () =>
                                    api.post(
                                        `/tickets/${ticketId}/knowledge-articles`,
                                        { query: "Gerar artigo de conhecimento" },
                                    ),
                                () => articleJob.start(),
                                "Não foi possível pedir o artigo.",
                            )
                        }
                    >
                        {article ? "Gerar de novo" : "Gerar artigo"}
                    </Button>
                }
            >
                {articleWaiting ? (
                    <p className="text-sm text-muted">
                        Na fila de processamento. Isso pode levar alguns
                        segundos.
                    </p>
                ) : articleJob.phase === "timeout" ? (
                    <p className="text-sm text-danger">
                        O artigo demorou demais. Confira se o worker da fila
                        está rodando.
                    </p>
                ) : article?.result ? (
                    <>
                        <p className="font-medium">{article.result.title}</p>
                        <div className="mt-2">
                            <Fields
                                items={[
                                    ["Problema", article.result.problem],
                                    ["Causa", article.result.cause],
                                    ["Solução", article.result.solution],
                                    ["Prevenção", article.result.prevention],
                                ]}
                            />
                        </div>
                        <Link
                            to="/conhecimento"
                            className="mt-3 inline-block text-sm font-medium text-brand-ink hover:underline"
                        >
                            Ver na base de conhecimento
                        </Link>
                    </>
                ) : (
                    <p className="text-sm text-muted">
                        Transforma a solução em um artigo reutilizável.
                    </p>
                )}
            </Section>

            {lastFailed && (
                <p className="mt-5 rounded-md bg-danger-tint px-3 py-2 text-xs text-danger">
                    Última geração com falha ({timeAgo(lastFailed.created_at)}):{" "}
                    {lastFailed.error ?? "erro desconhecido"}
                </p>
            )}
        </Card>
    );
}
