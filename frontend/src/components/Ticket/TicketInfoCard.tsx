import { Sparkles } from "lucide-react";
import type { Ticket } from "../../types/Ticket";
import { formatFullDateTime } from "../../lib/format";
import { PriorityBadge, StatusBadge, Badge } from "../ui/Badge";
import { Card } from "../ui/Card";

export default function TicketInfoCard({ ticket }: { ticket: Ticket }) {
    return (
        <Card>
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted">#{ticket.id}</span>
                <StatusBadge status={ticket.status} label={ticket.status_label} />
                <PriorityBadge
                    priority={ticket.priority}
                    label={ticket.priority_label}
                />
                <Badge>{ticket.category_label}</Badge>
                {ticket.ai_confidence !== null && (
                    <Badge
                        tone="brand"
                        icon={<Sparkles className="size-3.5" />}
                    >
                        IA {Math.round(ticket.ai_confidence * 100)}% de confiança
                    </Badge>
                )}
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight">
                {ticket.title}
            </h1>
            <p className="mt-1 text-sm text-muted">
                Aberto em {formatFullDateTime(ticket.created_at)}
                {ticket.resolved_at &&
                    ` · resolvido em ${ticket.resolution_time ?? formatFullDateTime(ticket.resolved_at)}`}
            </p>

            <p className="mt-5 max-w-prose whitespace-pre-wrap">
                {ticket.description}
            </p>
        </Card>
    );
}
