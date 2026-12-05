import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { KeyRound } from "lucide-react";
import api from "../api/axios";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import AuthLayout from "../components/layout/AuthLayout";
import { apiErrorMessage, fieldErrors } from "../lib/format";

export default function ResetPasswordPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const token = params.get("token") ?? "";
    const email = params.get("email") ?? "";

    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    if (!token || !email) {
        return (
            <AuthLayout title="Link inválido">
                <p className="text-sm text-muted">
                    O link de redefinição está incompleto. Peça um novo para
                    continuar.
                </p>
                <Link to="/esqueci-a-senha" className="mt-4 block">
                    <Button variant="primary" className="w-full">
                        Pedir novo link
                    </Button>
                </Link>
            </AuthLayout>
        );
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setError(null);
        setErrors({});

        if (password !== confirmation) {
            setErrors({ password_confirmation: "As senhas não são iguais." });
            return;
        }

        setLoading(true);
        try {
            await api.post("/reset-password", {
                token,
                email,
                password,
                password_confirmation: confirmation,
            });
            navigate("/login", {
                replace: true,
                state: { notice: "Senha redefinida. Entre com a nova senha." },
            });
        } catch (err) {
            const fields = fieldErrors(err);
            if (fields.password) setErrors(fields);
            else
                setError(
                    apiErrorMessage(err, "Não foi possível redefinir a senha."),
                );
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout title="Nova senha" subtitle={`Conta: ${email}`}>
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {error && (
                    <p
                        role="alert"
                        className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger"
                    >
                        {error}{" "}
                        <Link
                            to="/esqueci-a-senha"
                            className="font-medium underline"
                        >
                            Pedir novo link
                        </Link>
                    </p>
                )}
                <Field
                    label="Nova senha"
                    hint="Mínimo de 8 caracteres."
                    error={errors.password}
                >
                    <Input
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        required
                    />
                </Field>
                <Field
                    label="Repita a nova senha"
                    error={errors.password_confirmation}
                >
                    <Input
                        type="password"
                        autoComplete="new-password"
                        value={confirmation}
                        onChange={(e) => setConfirmation(e.target.value)}
                        required
                    />
                </Field>
                <Button
                    type="submit"
                    variant="primary"
                    loading={loading}
                    icon={<KeyRound className="size-4" />}
                    className="w-full"
                >
                    Redefinir senha
                </Button>
            </form>
        </AuthLayout>
    );
}
