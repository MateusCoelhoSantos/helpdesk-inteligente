import type { ReactNode } from "react";
import {
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    CircleDashed,
    Clock,
    Minus,
    PlayCircle,
} from "lucide-react";
import type { TicketPriority, TicketStatus } from "../../types/Ticket";

type Tone = "neutral" | "info" | "ok" | "warn" | "danger" | "brand";

const tones: Record<Tone, string> = {
    neutral: "bg-neutral-tint text-muted",
    info: "bg-info-tint text-info",
    ok: "bg-ok-tint text-ok",
    warn: "bg-warn-tint text-warn",
    danger: "bg-danger-tint text-danger",
    brand: "bg-brand-tint text-brand-ink",
};

export function Badge({
    tone = "neutral",
    icon,
    children,
}: {
    tone?: Tone;
    icon?: ReactNode;
    children: ReactNode;
}) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]}`}
        >
            {icon}
            {children}
        </span>
    );
}

const statusMap: Record<TicketStatus, { tone: Tone; icon: ReactNode }> = {
    open: { tone: "info", icon: <CircleDashed className="size-3.5" /> },
    in_progress: { tone: "warn", icon: <PlayCircle className="size-3.5" /> },
    waiting: { tone: "neutral", icon: <Clock className="size-3.5" /> },
    resolved: { tone: "ok", icon: <CheckCircle2 className="size-3.5" /> },
};

export function StatusBadge({
    status,
    label,
}: {
    status: TicketStatus;
    label: string;
}) {
    const config = statusMap[status] ?? statusMap.open;

    return (
        <Badge tone={config.tone} icon={config.icon}>
            {label}
        </Badge>
    );
}

const priorityMap: Record<TicketPriority, { tone: Tone; icon: ReactNode }> = {
    low: { tone: "neutral", icon: <ArrowDown className="size-3.5" /> },
    medium: { tone: "info", icon: <Minus className="size-3.5" /> },
    high: { tone: "warn", icon: <ArrowUp className="size-3.5" /> },
    critical: { tone: "danger", icon: <AlertTriangle className="size-3.5" /> },
};

export function PriorityBadge({
    priority,
    label,
}: {
    priority: TicketPriority;
    label: string;
}) {
    const config = priorityMap[priority] ?? priorityMap.medium;

    return (
        <Badge tone={config.tone} icon={config.icon}>
            {label}
        </Badge>
    );
}
