import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";
import { apiErrorMessage } from "../lib/format";
import { useApi } from "../hooks/useApi";
import type { Ticket } from "../types/Ticket";
import type { Comment } from "../types/Comment";
import type { Attachment } from "../types/Attachment";
import type { History } from "../types/History";
import type { AIGeneration } from "../types/AIGeneration";
import TicketInfoCard from "../components/Ticket/TicketInfoCard";
import TicketControls from "../components/Ticket/TicketControls";
import CommentsCard from "../components/Ticket/CommentsCard";
import AttachmentsCard from "../components/Ticket/AttachmentsCard";
import HistoryTimeline from "../components/Ticket/HistoryTimeline";
import AIAssistant from "../components/AI/AIAssistant";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import { Skeleton } from "../components/ui/Skeleton";
import { useToast } from "../components/ui/Toast";

export default function TicketDetailsPage() {
    const { id = "" } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const toast = useToast();

    const ticket = useApi<{ data: Ticket }>(`/tickets/${id}`);
    const comments = useApi<{ data: Comment[] }>(`/tickets/${id}/comments`);
    const attachments = useApi<{ data: Attachment[] }>(`/tickets/${id}/attachments`);
    const history = useApi<{ data: History[] }>(`/tickets/${id}/history`);
    const generations = useApi<{ data: AIGeneration[] }>(`/tickets/${id}/ai-generations`);

    const [current, setCurrent] = useState<Ticket | null>(null);
    const [saving, setSaving] = useState(false);
    const [draft, setDraft] = useState("");

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (ticket.data) setCurrent(ticket.data.data);
    }, [ticket.data]);

    const reloadGenerations = useCallback(
        () => generations.reload(true),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [generations.reload],
    );

    async function handleChange(changes: Partial<Ticket>) {
        if (!current) return;
        const previous = current;
        setCurrent({ ...current, ...changes });
        setSaving(true);

        try {
            const response = await api.put<{ ticket: Ticket; message: string }>(
                `/tickets/${id}`,
                changes,
            );
            setCurrent(response.data.ticket);
            toast.success("Chamado atualizado.");
            void history.reload(true);
        } catch (error) {
            setCurrent(previous);
            toast.error(
                apiErrorMessage(error, "Não foi possível atualizar o chamado."),
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleComment(message: string) {
        try {
            await api.post(`/tickets/${id}/comments`, { message });
            setDraft("");
            await Promise.all([comments.reload(true), history.reload(true)]);
        } catch (error) {
            toast.error(
                apiErrorMessage(error, "Não foi possível enviar o comentário."),
            );
        }
    }

    async function handleUpload(file: File) {
        const form = new FormData();
        form.append("file", file);

        try {
            await api.post(`/tickets/${id}/attachments`, form);
            toast.success("Arquivo anexado.");
            await attachments.reload(true);
        } catch (error) {
            toast.error(
                apiErrorMessage(error, "Não foi possível anexar o arquivo."),
            );
        }
    }

    async function handleDelete() {
        if (!window.confirm("Excluir este chamado? Isso não pode ser desfeito."))
            return;

        try {
            await api.delete(`/tickets/${id}`);
            toast.success("Chamado excluído.");
            navigate("/chamados");
        } catch (error) {
            toast.error(
                apiErrorMessage(error, "Não foi possível excluir o chamado."),
            );
        }
    }

    if (ticket.error) {
        return (
            <ErrorState message={ticket.error} onRetry={() => ticket.reload()} />
        );
    }

    if (!current) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-48" />
                <Skeleton className="h-72" />
            </div>
        );
    }

    return (
        <div className="rise">
            <div className="mb-4 flex items-center justify-between">
                <Link
                    to="/chamados"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
                >
                    <ArrowLeft className="size-4" />
                    Chamados
                </Link>
                {user?.role === "admin" && (
                    <Button
                        size="sm"
                        variant="danger"
                        onClick={handleDelete}
                        icon={<Trash2 className="size-4" />}
                    >
                        Excluir
                    </Button>
                )}
            </div>

            <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
                <div className="min-w-0 space-y-4">
                    <TicketInfoCard ticket={current} />
                    <AIAssistant
                        ticketId={id}
                        generations={generations.data?.data ?? []}
                        reloadGenerations={reloadGenerations}
                        onUseReply={(reply) => {
                            setDraft(reply);
                            document
                                .getElementById("comment-draft")
                                ?.focus({ preventScroll: false });
                        }}
                    />
                    <CommentsCard
                        comments={comments.data?.data ?? []}
                        draft={draft}
                        onDraftChange={setDraft}
                        onSubmit={handleComment}
                    />
                </div>

                <div className="space-y-4">
                    <TicketControls
                        ticket={current}
                        saving={saving}
                        onChange={handleChange}
                    />
                    <AttachmentsCard
                        attachments={attachments.data?.data ?? []}
                        onUpload={handleUpload}
                    />
                    <HistoryTimeline histories={history.data?.data ?? []} />
                </div>
            </div>
        </div>
    );
}
