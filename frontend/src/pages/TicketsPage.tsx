import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    ChevronLeft,
    ChevronRight,
    Inbox,
    PlusCircle,
    Search,
    SearchX,
} from "lucide-react";
import { useApi } from "../hooks/useApi";
import type { Paginated } from "../types/Api";
import type { Ticket } from "../types/Ticket";
import {
    CATEGORY_OPTIONS,
    PRIORITY_OPTIONS,
    STATUS_OPTIONS,
} from "../lib/labels";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Input, Select } from "../components/ui/Field";
import { PageHeader } from "../components/ui/PageHeader";
import { Skeleton } from "../components/ui/Skeleton";
import TicketTable from "../components/Ticket/TicketTable";

const SORTS = [
    { value: "created_at:desc", label: "Mais recentes" },
    { value: "created_at:asc", label: "Mais antigos" },
    { value: "updated_at:desc", label: "Atualizados há pouco" },
    { value: "title:asc", label: "Título (A–Z)" },
];

export default function TicketsPage() {
    const [params, setParams] = useSearchParams();

    const q = params.get("q") ?? "";
    const status = params.get("status") ?? "";
    const priority = params.get("priority") ?? "";
    const category = params.get("category") ?? "";
    const sortValue = params.get("sort") ?? "created_at:desc";
    const page = Number(params.get("page") ?? 1);

    const [search, setSearch] = useState(q);

    function update(changes: Record<string, string>) {
        const next = new URLSearchParams(params);

        Object.entries(changes).forEach(([key, value]) => {
            if (value) next.set(key, value);
            else next.delete(key);
        });

        if (!("page" in changes)) next.delete("page");
        setParams(next, { replace: true });
    }

    // Busca com atraso para não consultar a API a cada tecla.
    useEffect(() => {
        if (search === q) return;
        const timer = window.setTimeout(() => update({ q: search }), 350);
        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const [sort, direction] = sortValue.split(":");

    const { data, loading, error, reload } = useApi<Paginated<Ticket>>(
        "/tickets",
        { q, status, priority, category, sort, direction, page },
    );

    const filtered = !!(q || status || priority || category);

    return (
        <div className="rise">
            <PageHeader
                title="Chamados"
                description={
                    data
                        ? `${data.meta.total} ${data.meta.total === 1 ? "chamado" : "chamados"}${filtered ? " com esses filtros" : ""}.`
                        : undefined
                }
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

            <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_repeat(4,10.5rem)]">
                <div className="relative sm:col-span-2 lg:col-span-1">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                        aria-hidden
                    />
                    <Input
                        type="search"
                        aria-label="Buscar chamados"
                        placeholder="Buscar por título ou descrição"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <Select
                    aria-label="Filtrar por status"
                    value={status}
                    onChange={(e) => update({ status: e.target.value })}
                >
                    <option value="">Todos os status</option>
                    {STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </Select>
                <Select
                    aria-label="Filtrar por prioridade"
                    value={priority}
                    onChange={(e) => update({ priority: e.target.value })}
                >
                    <option value="">Toda prioridade</option>
                    {PRIORITY_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </Select>
                <Select
                    aria-label="Filtrar por categoria"
                    value={category}
                    onChange={(e) => update({ category: e.target.value })}
                >
                    <option value="">Toda categoria</option>
                    {CATEGORY_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </Select>
                <Select
                    aria-label="Ordenar por"
                    value={sortValue}
                    onChange={(e) => update({ sort: e.target.value })}
                >
                    {SORTS.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </Select>
            </div>

            <Card className="[&>div]:p-0">
                {loading && !data ? (
                    <div className="space-y-3 p-5">
                        {Array.from({ length: 6 }, (_, i) => (
                            <Skeleton key={i} className="h-10" />
                        ))}
                    </div>
                ) : error ? (
                    <ErrorState message={error} onRetry={() => reload()} />
                ) : data && data.data.length > 0 ? (
                    <div className={loading ? "opacity-60" : ""}>
                        <TicketTable tickets={data.data} />
                    </div>
                ) : filtered ? (
                    <EmptyState
                        icon={<SearchX className="size-5" />}
                        title="Nenhum chamado encontrado"
                        action={
                            <Button
                                onClick={() => {
                                    setSearch("");
                                    setParams({}, { replace: true });
                                }}
                            >
                                Limpar filtros
                            </Button>
                        }
                    >
                        Tente outro termo ou remova algum filtro.
                    </EmptyState>
                ) : (
                    <EmptyState
                        icon={<Inbox className="size-5" />}
                        title="Nenhum chamado ainda"
                    >
                        Os chamados abertos aparecem aqui.
                    </EmptyState>
                )}
            </Card>

            {data && data.meta.last_page > 1 && (
                <nav
                    aria-label="Paginação"
                    className="mt-4 flex items-center justify-between text-sm"
                >
                    <span className="text-muted">
                        Página {data.meta.current_page} de{" "}
                        {data.meta.last_page}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            disabled={page <= 1}
                            onClick={() => update({ page: String(page - 1) })}
                            icon={<ChevronLeft className="size-4" />}
                        >
                            Anterior
                        </Button>
                        <Button
                            size="sm"
                            disabled={page >= data.meta.last_page}
                            onClick={() => update({ page: String(page + 1) })}
                        >
                            Próxima
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>
                </nav>
            )}
        </div>
    );
}
