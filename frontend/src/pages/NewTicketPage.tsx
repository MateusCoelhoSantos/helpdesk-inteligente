import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Send, Sparkles } from "lucide-react";
import api from "../api/axios";
import { apiErrorMessage } from "../lib/format";
import type { Ticket } from "../types/Ticket";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field, Input, Textarea } from "../components/ui/Field";
import { PageHeader } from "../components/ui/PageHeader";
import { useToast } from "../components/ui/Toast";

export default function NewTicketPage() {
    const navigate = useNavigate();
    const toast = useToast();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setError(null);
        setSending(true);

        try {
            const response = await api.post<{ ticket: Ticket }>("/tickets", {
                title,
                description,
            });

            const ticket = response.data.ticket;

            toast.success(
                `Chamado aberto. A IA definiu categoria "${ticket.category_label}" e prioridade "${ticket.priority_label}".`,
            );
            window.dispatchEvent(new Event("helpdesk:notifications"));
            navigate(`/chamados/${ticket.id}`);
        } catch (err) {
            setError(
                apiErrorMessage(err, "Não foi possível abrir o chamado."),
            );
            setSending(false);
        }
    }

    return (
        <div className="rise mx-auto max-w-2xl">
            <PageHeader
                title="Novo chamado"
                description="Descreva o problema com o máximo de detalhe. Categoria e prioridade são definidas pela IA."
            />

            <Card>
                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <p
                            role="alert"
                            className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger"
                        >
                            {error}
                        </p>
                    )}

                    <Field label="Título">
                        <Input
                            value={title}
                            maxLength={255}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex.: VPN cai a cada 10 minutos"
                            required
                            disabled={sending}
                        />
                    </Field>

                    <Field
                        label="Descrição"
                        hint="Quanto mais contexto (quando começou, o que já tentou, mensagem de erro), melhor a classificação."
                    >
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="min-h-40"
                            required
                            disabled={sending}
                        />
                    </Field>

                    {sending && (
                        <p
                            role="status"
                            className="flex items-center gap-2 rounded-md bg-brand-tint px-3 py-2 text-sm text-brand-ink"
                        >
                            <Sparkles className="size-4 animate-pulse" />
                            A IA está classificando o chamado. Pode levar alguns
                            segundos.
                        </p>
                    )}

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            variant="primary"
                            loading={sending}
                            icon={<Send className="size-4" />}
                        >
                            Abrir chamado
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
