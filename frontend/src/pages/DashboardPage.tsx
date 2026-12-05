import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Inbox, PlusCircle } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../auth/AuthContext";
import type { DashboardStats } from "../types/Dashboard";
import type { Paginated } from "../types/Api";
import type { Ticket } from "../types/Ticket";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import TicketTable from "../components/Ticket/TicketTable";

const segments = [
    { key: "open_tickets", label: "Abertos", color: "var(--info)" },
    { key: "in_progress_tickets", label: "Em andamento", color: "var(--warn)" },
    { key: "waiting_tickets", label: "Aguardando", color: "var(--line-strong)" },
    { key: "resolved_tickets", label: "Resolvidos", color: "var(--ok)" },
] as const;

export default function DashboardPage() {
    const { user } = useAuth();
    const stats = useApi<DashboardStats>("/dashboard");
    const recent = useApi<Paginated<Ticket>>("/tickets", {
        sort: "created_at",
        direction: "desc",
    });

    const data = stats.data;
    const active = data
        ? data.open_tickets + data.in_progress_tickets + data.waiting_tickets
        : 0;
    const resolvedShare =
        data && data.total_tickets > 0
            ? Math.round((data.resolved_tickets / data.total_tickets) * 100)
            : 0;

    return (
        <div className="rise">
            <PageHeader
                title={`Olá, ${user?.name.split(" ")[0] ?? ""}`}
                description="Panorama da fila de atendimento."
                action={
                    <Link to="/chamados/novo">
                        <Button
                            variant="primary"
                            icon={<PlusCircle className="size-4" />}
                        >
                            Novo chamado
                        </Button>
                    </Link>
                }
            />

            {stats.error ? (
                <Card>
                    <ErrorState
                        message={stats.error}
                        onRetry={() => stats.reload()}
                    />
                </Card>
            ) : (
                <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
                    <Card title="Fila de atendimento">
                        {!data ? (
                            <Skeleton className="h-28" />
                        ) : data.total_tickets === 0 ? (
                            <p className="text-sm text-muted">
                                Nenhum chamado cadastrado ainda.
                            </p>
                        ) : (
                            <>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-4xl font-bold tracking-tight">
                                        {active}
                                    </span>
                                    <span className="text-sm text-muted">
                                        em aberto de {data.total_tickets}{" "}
                                        chamados · {resolvedShare}% resolvidos
                                    </span>
                                </div>

                                <div
                                    role="img"
                                    aria-label={segments
                                        .map(
                                            (s) =>
                                                `${s.label}: ${data[s.key]}`,
                                        )
                                        .join(", ")}
                                    className="mt-5 flex h-3 overflow-hidden rounded-full bg-surface-2"
                                >
                                    {segments.map((segment) => (
                                        <div
                                            key={segment.key}
                                            style={{
                                                width: `${(data[segment.key] / data.total_tickets) * 100}%`,
                                                background: segment.color,
                                            }}
                                        />
                                    ))}
                                </div>

                                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                                    {segments.map((segment) => (
                                        <div key={segment.key}>
                                            <dt className="flex items-center gap-2 text-xs text-muted">
                                                <span
                                                    className="size-2.5 rounded-full"
                                                    style={{
                                                        background:
                                                            segment.color,
                                                    }}
                                                />
                                                {segment.label}
                                            </dt>
                                            <dd className="text-xl font-semibold">
                                                {data[segment.key]}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </>
                        )}
                    </Card>

                    <Link
                        to="/chamados?priority=critical"
                        className={`group flex flex-col justify-between rounded-lg border p-5 transition-colors ${
                            data && data.critical_tickets > 0
                                ? "border-danger/40 bg-danger-tint hover:border-danger"
                                : "border-line bg-surface hover:border-line-strong"
                        }`}
                    >
                        <span
                            className={`flex items-center gap-2 text-sm font-medium ${
                                data && data.critical_tickets > 0
                                    ? "text-danger"
                                    : "text-muted"
                            }`}
                        >
                            <AlertTriangle className="size-4" />
                            Críticos
                        </span>
                        <span className="mt-6 text-4xl font-bold tracking-tight">
                            {data ? data.critical_tickets : "–"}
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-sm text-muted group-hover:text-ink">
                            Ver chamados críticos
                            <ArrowRight className="size-4" />
                        </span>
                    </Link>
                </div>
            )}

            <Card
                title="Chamados recentes"
                className="mt-4 [&>div]:p-0"
                action={
                    <Link
                        to="/chamados"
                        className="text-sm font-medium text-brand-ink hover:underline"
                    >
                        Ver todos
                    </Link>
                }
            >
                {recent.loading ? (
                    <div className="space-y-3 p-5">
                        <Skeleton className="h-10" />
                        <Skeleton className="h-10" />
                        <Skeleton className="h-10" />
                    </div>
                ) : recent.error ? (
                    <ErrorState
                        message={recent.error}
                        onRetry={() => recent.reload()}
                    />
                ) : recent.data && recent.data.data.length > 0 ? (
                    <TicketTable tickets={recent.data.data.slice(0, 6)} />
                ) : (
                    <EmptyState
                        icon={<Inbox className="size-5" />}
                        title="Nenhum chamado ainda"
                        action={
                            <Link to="/chamados/novo">
                                <Button variant="primary">
                                    Abrir o primeiro chamado
                                </Button>
                            </Link>
                        }
                    >
                        Quando alguém abrir um chamado, ele aparece aqui.
                    </EmptyState>
                )}
            </Card>
        </div>
    );
}
