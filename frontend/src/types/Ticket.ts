export type TicketStatus = "open" | "in_progress" | "waiting" | "resolved";
export type TicketPriority = "low" | "medium" | "high" | "critical";
export type TicketCategory =
    | "hardware"
    | "software"
    | "network"
    | "access"
    | "other";

export interface Ticket {
    id: number;
    title: string;
    description: string;
    category: TicketCategory | null;
    category_label: string;
    priority: TicketPriority;
    priority_label: string;
    status: TicketStatus;
    status_label: string;
    created_at: string;
    updated_at: string;
    resolved_at: string | null;
    resolution_time: string | null;
    ai_provider: string | null;
    ai_confidence: number | null;
}
