import { Link } from "react-router-dom";
import type { Ticket } from "../../types/Ticket";
import { PriorityBadge, StatusBadge } from "../ui/Badge";
import { timeAgo } from "../../lib/format";

export default function TicketTable({ tickets }: { tickets: Ticket[] }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
                <thead>
                    <tr className="border-b border-line text-xs font-medium text-muted">
                        <th className="w-16 px-5 py-3">Nº</th>
                        <th className="px-3 py-3">Chamado</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Prioridade</th>
                        <th className="px-5 py-3 text-right">Aberto</th>
                    </tr>
                </thead>
                <tbody>
                    {tickets.map((ticket) => (
                        <tr
                            key={ticket.id}
                            className="group relative border-b border-line last:border-0 hover:bg-surface-2/60"
                        >
                            <td className="px-5 py-3 text-muted">
                                #{ticket.id}
                            </td>
                            <td className="px-3 py-3">
                                <Link
                                    to={`/chamados/${ticket.id}`}
                                    className="font-medium after:absolute after:inset-0 hover:text-brand-ink hover:underline"
                                >
                                    {ticket.title}
                                </Link>
                                <p className="text-xs text-muted">
                                    {ticket.category_label}
                                </p>
                            </td>
                            <td className="px-3 py-3">
                                <StatusBadge
                                    status={ticket.status}
                                    label={ticket.status_label}
                                />
                            </td>
                            <td className="px-3 py-3">
                                <PriorityBadge
                                    priority={ticket.priority}
                                    label={ticket.priority_label}
                                />
                            </td>
                            <td className="px-5 py-3 text-right whitespace-nowrap text-muted">
                                {timeAgo(ticket.created_at)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
