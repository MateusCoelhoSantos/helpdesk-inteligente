import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "../ui/Button";
import { Textarea } from "../ui/Field";

interface Props {
    value: string;
    onChange: (value: string) => void;
    onSubmit: (message: string) => Promise<void>;
}

export default function CommentForm({ value, onChange, onSubmit }: Props) {
    const [sending, setSending] = useState(false);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        if (!value.trim()) return;

        setSending(true);
        try {
            await onSubmit(value.trim());
        } finally {
            setSending(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
                id="comment-draft"
                aria-label="Novo comentário"
                placeholder="Escreva uma resposta ou observação"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={sending}
            />
            <div className="flex justify-end">
                <Button
                    type="submit"
                    variant="primary"
                    loading={sending}
                    disabled={!value.trim()}
                    icon={<Send className="size-4" />}
                >
                    Comentar
                </Button>
            </div>
        </form>
    );
}
