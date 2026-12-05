import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import AuthLayout from "../components/layout/AuthLayout";
import { apiErrorMessage, fieldErrors } from "../lib/format";

export default function RegisterPage() {
    const { user, register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    if (user) return <Navigate to="/" replace />;

    const set =
        (key: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement>) =>
            setForm((f) => ({ ...f, [key]: e.target.value }));

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setError(null);
        setErrors({});

        if (form.password !== form.password_confirmation) {
            setErrors({
                password_confirmation: "As senhas não são iguais.",
            });
            return;
        }

        setLoading(true);
        try {
            await register(form);
            navigate("/", { replace: true });
        } catch (err) {
            const fields = fieldErrors(err);
            if (Object.keys(fields).length > 0) setErrors(fields);
            else setError(apiErrorMessage(err, "Não foi possível criar a conta."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Criar conta"
            subtitle="Abra chamados e acompanhe o atendimento."
        >
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {error && (
                    <p
                        role="alert"
                        className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger"
                    >
                        {error}
                    </p>
                )}

                <Field label="Nome" error={errors.name}>
                    <Input
                        autoComplete="name"
                        value={form.name}
                        onChange={set("name")}
                        required
                    />
                </Field>

                <Field label="E-mail" error={errors.email}>
                    <Input
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={set("email")}
                        required
                    />
                </Field>

                <Field
                    label="Senha"
                    hint="Mínimo de 8 caracteres."
                    error={errors.password}
                >
                    <Input
                        type="password"
                        autoComplete="new-password"
                        value={form.password}
                        onChange={set("password")}
                        minLength={8}
                        required
                    />
                </Field>

                <Field
                    label="Repita a senha"
                    error={errors.password_confirmation}
                >
                    <Input
                        type="password"
                        autoComplete="new-password"
                        value={form.password_confirmation}
                        onChange={set("password_confirmation")}
                        required
                    />
                </Field>

                <Button
                    type="submit"
                    variant="primary"
                    loading={loading}
                    icon={<UserPlus className="size-4" />}
                    className="w-full"
                >
                    Criar conta
                </Button>

                <p className="text-center text-sm text-muted">
                    Já tem conta?{" "}
                    <Link
                        to="/login"
                        className="font-medium text-brand-ink hover:underline"
                    >
                        Entrar
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
