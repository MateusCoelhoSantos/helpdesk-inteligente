import type { Ticket } from "../../types/Ticket";
import {
    CATEGORY_OPTIONS,
    PRIORITY_OPTIONS,
    STATUS_OPTIONS,
} from "../../lib/labels";
import { Card } from "../ui/Card";
import { Field, Select } from "../ui/Field";

interface Props {
    ticket: Ticket;
    saving: boolean;
    onChange: (changes: Partial<Pick<Ticket, "status" | "priority" | "category">>) => void;
}

export default function TicketControls({ ticket, saving, onChange }: Props) {
    return (
        <Card title="Classificação">
            <div className="space-y-4">
                <Field label="Status">
                    <Select
                        value={ticket.status}
                        disabled={saving}
                        onChange={(e) =>
                            onChange({
                                status: e.target.value as Ticket["status"],
                            })
                        }
                    >
                        {STATUS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field
                    label="Prioridade"
                    hint="Ajuste se a IA errou a classificação."
                >
                    <Select
                        value={ticket.priority}
                        disabled={saving}
                        onChange={(e) =>
                            onChange({
                                priority: e.target.value as Ticket["priority"],
                            })
                        }
                    >
                        {PRIORITY_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Categoria">
                    <Select
                        value={ticket.category ?? "other"}
                        disabled={saving}
                        onChange={(e) =>
                            onChange({
                                category: e.target.value as Ticket["category"],
                            })
                        }
                    >
                        {CATEGORY_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </Select>
                </Field>
            </div>
        </Card>
    );
}
