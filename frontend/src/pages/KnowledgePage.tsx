import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpenText, Search, SearchX } from "lucide-react";
import { useApi } from "../hooks/useApi";
import type { Paginated } from "../types/Api";
import type { KnowledgeArticle } from "../types/Knowledge";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Input } from "../components/ui/Field";
import { PageHeader } from "../components/ui/PageHeader";
import { Skeleton } from "../components/ui/Skeleton";
import { formatDateTime } from "../lib/format";

export default function KnowledgePage() {
    const [input, setInput] = useState("");
    const [q, setQ] = useState("");
    const [openId, setOpenId] = useState<number | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => setQ(input.trim()), 350);
        return () => window.clearTimeout(timer);
    }, [input]);

    const { data, loading, error, reload } = useApi<Paginated<KnowledgeArticle>>(
        q ? "/knowledge-articles/search" : "/knowledge-articles",
        q ? { q } : {},
    );

    const articles = data?.data ?? [];

    return (
        <div className="rise">
            <PageHeader
                title="Base de conhecimento"
                description="Artigos gerados pela IA a partir de chamados resolvidos. Consulte antes de abrir um chamado novo."
            />

            <div className="relative mb-4 max-w-md">
                <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                    aria-hidden
                />
                <Input
                    type="search"
                    aria-label="Buscar artigos"
                    placeholder="Buscar por título"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="pl-9"
                />
            </div>

            {loading && !data ? (
                <div className="space-y-3">
                    <Skeleton className="h-20" />
                    <Skeleton className="h-20" />
                </div>
            ) : error ? (
                <Card>
                    <ErrorState message={error} onRetry={() => reload()} />
                </Card>
            ) : articles.length === 0 ? (
                <Card>
                    {q ? (
                        <EmptyState
                            icon={<SearchX className="size-5" />}
                            title="Nenhum artigo encontrado"
                        >
                            Nada com “{q}” no título.
                        </EmptyState>
                    ) : (
                        <EmptyState
                            icon={<BookOpenText className="size-5" />}
                            title="Nenhum artigo ainda"
                        >
                            Abra um chamado e use “Gerar artigo” no assistente
                            de IA para criar o primeiro.
                        </EmptyState>
                    )}
                </Card>
            ) : (
                <ul className="space-y-3">
                    {articles.map((article) => {
                        const expanded = openId === article.id;
                        return (
                            <li
                                key={article.id}
                                className="rounded-lg border border-line bg-surface"
                            >
                                <button
                                    onClick={() =>
                                        setOpenId(expanded ? null : article.id)
                                    }
                                    aria-expanded={expanded}
                                    className="w-full rounded-lg px-5 py-4 text-left hover:bg-surface-2/60"
                                >
                                    <span className="block font-semibold">
                                        {article.title}
                                    </span>
                                    <span
                                        className={`mt-1 block max-w-prose text-sm text-muted ${expanded ? "" : "line-clamp-2"}`}
                                    >
                                        {article.problem}
                                    </span>
                                </button>

                                {expanded && (
                                    <div className="space-y-4 border-t border-line px-5 py-4 text-sm">
                                        {(
                                            [
                                                ["Causa", article.cause],
                                                ["Solução", article.solution],
                                                ["Prevenção", article.prevention],
                                            ] as const
                                        ).map(([label, value]) => (
                                            <div key={label}>
                                                <p className="font-medium text-muted">
                                                    {label}
                                                </p>
                                                <p className="mt-0.5 max-w-prose whitespace-pre-wrap">
                                                    {value}
                                                </p>
                                            </div>
                                        ))}
                                        <p className="text-xs text-muted">
                                            {article.ticket_id && (
                                                <>
                                                    Origem:{" "}
                                                    <Link
                                                        to={`/chamados/${article.ticket_id}`}
                                                        className="font-medium text-brand-ink hover:underline"
                                                    >
                                                        chamado #{article.ticket_id}
                                                    </Link>{" "}
                                                    ·{" "}
                                                </>
                                            )}
                                            criado em{" "}
                                            {formatDateTime(article.created_at)}
                                        </p>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
