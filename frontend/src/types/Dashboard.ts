export interface DashboardStats {
    total_tickets: number;
    open_tickets: number;
    in_progress_tickets: number;
    waiting_tickets: number;
    resolved_tickets: number;
    critical_tickets: number;
    by_priority: Record<"low" | "medium" | "high" | "critical", number>;
    by_category: Record<
        "hardware" | "software" | "network" | "access" | "other",
        number
    >;
    days: number;
    daily: { date: string; created: number; resolved: number }[];
    resolution: {
        resolved_count: number;
        average_minutes: number | null;
        sla_percent: number | null;
    };
}
