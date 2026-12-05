import { Link } from "react-router-dom";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import api from "../api/axios";
import { useApi } from "../hooks/useApi";
import type { Paginated } from "../types/Api";
import type { AppNotification } from "../types/Notification";
import { timeAgo } from "../lib/format";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { PageHeader } from "../components/ui/PageHeader";
import { Skeleton } from "../components/ui/Skeleton";
import { useToast } from "../components/ui/Toast";

/** A API devolve a URL do chamado do back-end; extraímos só o id. */
function ticketPath(url: string | null): string | null {
    const match = url?.match(/tickets\/(\d+)/);
    return match ? `/chamados/${match[1]}` : null;
}

export default function NotificationsPage() {
    const { data, loading, error, reload } =
        useApi<Paginated<AppNotification>>("/notifications");
    const toast = useToast();

    const items = data?.data ?? [];
    const unread = items.filter((n) => !n.read).length;

    async function refresh() {
        await reload(true);
        window.dispatchEvent(new Event("helpdesk:notifications"));
    }

    async function markOne(id: number) {
        try {
            await api.patch(`/notifications/${id}/read`);
            await refresh();
        } catch {
            toast.error("Não foi possível marcar como lida.");
        }
    }

    async function markAll() {
        try {
            await api.patch("/notifications/read-all");
            await refresh();
        } catch {
            toast.error("Não foi possível marcar todas como lidas.");
        }
    }

    return (
        <div className="rise">
            <PageHeader
                title="Notificações"
                description={
                    unread > 0
                        ? `${unread} ${unread === 1 ? "não lida" : "não lidas"}.`
                        : undefined
                }
                action={
                    unread > 0 && (
                        <Button
                            onClick={markAll}
                            icon={<CheckCheck className="size-4" />}
                        >
                            Marcar todas como lidas
                        </Button>
                    )
                }
            />

            <Card className="[&>div]:p-0">
                {loading && !data ? (
                    <div className="space-y-3 p-5">
                        <Skeleton className="h-12" />
                        <Skeleton className="h-12" />
                    </div>
                ) : error ? (
                    <ErrorState message={error} onRetry={() => reload()} />
                ) : items.length === 0 ? (
                    <EmptyState
                        icon={<BellOff className="size-5" />}
                        title="Nada por aqui"
                    >
                        Avisos sobre seus chamados aparecem nesta lista.
                    </EmptyState>
                ) : (
                    <ul>
                        {items.map((n) => {
                            const path = ticketPath(n.ticket_url);
                            return (
                                <li
                                    key={n.id}
                                    className={`flex items-start gap-3 border-b border-line px-5 py-4 last:border-0 ${
                                        n.read ? "" : "bg-brand-tint/50"
                                    }`}
                                >
                                    <Bell
                                        className={`mt-0.5 size-4 shrink-0 ${n.read ? "text-muted" : "text-brand"}`}
                                        aria-hidden
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className={n.read ? "" : "font-semibold"}>
                                            {n.title}
                                        </p>
                                        <p className="text-sm text-muted">
                                            {n.message}
                                        </p>
                                        <p className="mt-1 flex items-center gap-3 text-xs text-muted">
                                            {timeAgo(n.created_at)}
                                            {path && (
                                                <Link
                                                    to={path}
                                                    onClick={() =>
                                                        !n.read && markOne(n.id)
                                                    }
                                                    className="font-medium text-brand-ink hover:underline"
                                                >
                                                    Abrir chamado
                                                </Link>
                                            )}
                                        </p>
                                    </div>
                                    {!n.read && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => markOne(n.id)}
                                        >
                                            Marcar como lida
                                        </Button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Card>
        </div>
    );
}
