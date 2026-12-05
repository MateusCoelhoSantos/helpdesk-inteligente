import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck, Send } from "lucide-react";
import api from "../api/axios";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import AuthLayout from "../components/layout/AuthLayout";
import { apiErrorMessage } from "../lib/format";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await api.post("/forgot-password", { email });
            setSent(true);
        } catch (err) {
            setError(apiErrorMessage(err, "Não foi possível enviar o e-mail."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Esqueci a senha"
            subtitle="Informe seu e-mail e enviaremos um link para criar uma senha nova."
        >
            {sent ? (
                <div className="space-y-5" role="status">
                    <p className="flex items-start gap-3 rounded-md bg-ok-tint px-3 py-3 text-sm text-ok">
                        <MailCheck className="mt-0.5 size-4 shrink-0" />
                        Se {email} estiver cadastrado, o link já está a caminho.
                        Ele vale por 60 minutos.
                    </p>
                    <Button
                        onClick={() => setSent(false)}
                        className="w-full"
                    >
                        Usar outro e-mail
                    </Button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    {error && (
                        <p
                            role="alert"
                            className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger"
                        >
                            {error}
                        </p>
                    )}
                    <Field label="E-mail">
                        <Input
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </Field>
                    <Button
                        type="submit"
                        variant="primary"
                        loading={loading}
                        icon={<Send className="size-4" />}
                        className="w-full"
                    >
                        Enviar link
                    </Button>
                </form>
            )}

            <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
            >
                <ArrowLeft className="size-4" />
                Voltar para o login
            </Link>
        </AuthLayout>
    );
}
