import type {
    TicketCategory,
    TicketPriority,
    TicketStatus,
} from "../types/Ticket";

export const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
    { value: "open", label: "Aberto" },
    { value: "in_progress", label: "Em andamento" },
    { value: "waiting", label: "Aguardando" },
    { value: "resolved", label: "Resolvido" },
];

export const PRIORITY_OPTIONS: { value: TicketPriority; label: string }[] = [
    { value: "low", label: "Baixa" },
    { value: "medium", label: "Média" },
    { value: "high", label: "Alta" },
    { value: "critical", label: "Crítica" },
];

export const CATEGORY_OPTIONS: { value: TicketCategory; label: string }[] = [
    { value: "hardware", label: "Hardware" },
    { value: "software", label: "Software" },
    { value: "network", label: "Rede" },
    { value: "access", label: "Acesso e permissões" },
    { value: "other", label: "Outro" },
];
