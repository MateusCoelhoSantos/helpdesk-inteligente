import { Link } from "react-router-dom";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Inbox,
    PlusCircle,
    Timer,
    TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../auth/AuthContext";
import type { DashboardStats } from "../types/Dashboard";
import type { Paginated } from "../types/Api";
import type { Ticket } from "../types/Ticket";
import { formatDuration } from "../lib/format";
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from "../lib/labels";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import TicketTable from "../components/Ticket/TicketTable";
import LineChart from "../components/charts/LineChart";
import BarList from "../components/charts/BarList";
import Meter from "../components/charts/Meter";

const segments = [
    { key: "open_tickets", label: "Abertos", color: "var(--info)" },
    { key: "in_progress_tickets", label: "Em andamento", color: "var(--warn)" },
    { key: "waiting_tickets", label: "Aguardando", color: "var(--line-strong)" },
    { key: "resolved_tickets", label: "Resolvidos", color: "var(--ok)" },
] as const;

const PERIODS = [7, 14, 30, 90];

export default function DashboardPage() {
    const { user } = useAuth();
    const [days, setDays] = useState(14);

    const stats = useApi<DashboardStats>("/dashboard", { days });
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

    const sla = data?.resolution.sla_percent ?? null;
    const slaTone = sla === null ? "ok" : sla >= 80 ? "ok" : sla >= 50 ? "warn" : "danger";

    const refreshing = stats.loading && !!data;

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

            <div
                role="group"
                aria-label="Período dos gráficos"
                className="mb-4 inline-flex rounded-md border border-line-strong bg-surface p-0.5"
            >
                {PERIODS.map((period) => (
                    <button
                        key={period}
                        onClick={() => setDays(period)}
                        aria-pressed={days === period}
                        className={`h-8 rounded px-3 text-sm font-medium transition-colors ${
                            days === period
                                ? "bg-brand-tint text-brand-ink"
                                : "text-muted hover:text-ink"
                        }`}
                    >
                        {period} dias
                    </button>
                ))}
            </div>

            {stats.error && !data ? (
                <Card>
                    <ErrorState
                        message={stats.error}
                        onRetry={() => stats.reload()}
                    />
                </Card>
            ) : (
                <div
                    className={`space-y-4 transition-opacity ${refreshing ? "opacity-60" : ""}`}
                >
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
                                        <span className="text-5xl font-bold tracking-tight [font-variant-numeric:proportional-nums]">
                                            {active}
                                        </span>
                                        <span className="text-sm text-muted">
                                            em aberto de {data.total_tickets}{" "}
                                            chamados · {resolvedShare}%
                                            resolvidos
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
                                        className="mt-5 flex h-2 gap-0.5 overflow-hidden rounded-full"
                                    >
                                        {segments.map((segment) =>
                                            data[segment.key] > 0 ? (
                                                <div
                                                    key={segment.key}
                                                    style={{
                                                        width: `${(data[segment.key] / data.total_tickets) * 100}%`,
                                                        background:
                                                            segment.color,
                                                    }}
                                                />
                                            ) : null,
                                        )}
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
                            <span className="mt-6 text-4xl font-bold tracking-tight [font-variant-numeric:proportional-nums]">
                                {data ? data.critical_tickets : "–"}
                            </span>
                            <span className="mt-1 flex items-center gap-1 text-sm text-muted group-hover:text-ink">
                                Ver chamados críticos
                                <ArrowRight className="size-4" />
                            </span>
                        </Link>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-lg border border-line bg-surface p-5">
                            <p className="flex items-center gap-2 text-sm text-muted">
                                <Timer className="size-4" />
                                Tempo médio de resolução
                            </p>
                            <p className="mt-2 text-2xl font-bold [font-variant-numeric:proportional-nums]">
                                {data?.resolution.average_minutes != null
                                    ? formatDuration(
                                          data.resolution.average_minutes,
                                      )
                                    : "–"}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                {data?.resolution.resolved_count ?? 0}{" "}
                                resolvidos nos últimos {days} dias
                            </p>
                        </div>

                        <div className="rounded-lg border border-line bg-surface p-5">
                            <p className="flex items-center gap-2 text-sm text-muted">
                                <CheckCircle2 className="size-4" />
                                Resolvidos dentro do SLA
                            </p>
                            <p className="mt-2 text-2xl font-bold [font-variant-numeric:proportional-nums]">
                                {sla !== null ? `${sla}%` : "–"}
                            </p>
                            <div className="mt-3">
                                <Meter
                                    percent={sla ?? 0}
                                    tone={slaTone}
                                    label="Resolvidos dentro do SLA"
                                />
                            </div>
                            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                                {slaTone === "danger" && (
                                    <TriangleAlert className="size-3.5 text-danger" />
                                )}
                                Meta: resolver em até 4 h
                            </p>
                        </div>

                        <div className="rounded-lg border border-line bg-surface p-5">
                            <p className="flex items-center gap-2 text-sm text-muted">
                                <Inbox className="size-4" />
                                Abertos no período
                            </p>
                            <p className="mt-2 text-2xl font-bold [font-variant-numeric:proportional-nums]">
                                {data
                                    ? data.daily.reduce(
                                          (sum, d) => sum + d.created,
                                          0,
                                      )
                                    : "–"}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                nos últimos {days} dias
                            </p>
                        </div>
                    </div>

                    <Card title="Chamados por dia">
                        {data ? (
                            <LineChart
                                dates={data.daily.map((d) => d.date)}
                                ariaLabel={`Chamados abertos e resolvidos por dia nos últimos ${data.days} dias`}
                                series={[
                                    {
                                        key: "created",
                                        label: "Abertos",
                                        color: "var(--series-1)",
                                        values: data.daily.map((d) => d.created),
                                    },
                                    {
                                        key: "resolved",
                                        label: "Resolvidos",
                                        color: "var(--series-2)",
                                        values: data.daily.map((d) => d.resolved),
                                    },
                                ]}
                            />
                        ) : (
                            <Skeleton className="h-60" />
                        )}
                    </Card>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <Card title="Por categoria">
                            {data ? (
                                <BarList
                                    ariaLabel="Chamados por categoria"
                                    unit={["chamado", "chamados"]}
                                    items={CATEGORY_OPTIONS.map((o) => ({
                                        key: o.value,
                                        label: o.label,
                                        value: data.by_category[o.value],
                                    })).sort((a, b) => b.value - a.value)}
                                />
                            ) : (
                                <Skeleton className="h-40" />
                            )}
                        </Card>
                        <Card title="Por prioridade">
                            {data ? (
                                <BarList
                                    ariaLabel="Chamados por prioridade"
                                    unit={["chamado", "chamados"]}
                                    items={[...PRIORITY_OPTIONS]
                                        .reverse()
                                        .map((o) => ({
                                            key: o.value,
                                            label: o.label,
                                            value: data.by_priority[o.value],
                                        }))}
                                />
                            ) : (
                                <Skeleton className="h-40" />
                            )}
                        </Card>
                    </div>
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
