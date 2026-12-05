import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import AuthLayout from "../components/layout/AuthLayout";
import { apiErrorMessage } from "../lib/format";

export default function LoginPage() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const state = location.state as {
        from?: { pathname: string };
        notice?: string;
    } | null;
    const from = state?.from?.pathname;

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    if (user) {
        return <Navigate to={from ?? "/"} replace />;
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await login(email, password);
            navigate(from ?? "/", { replace: true });
        } catch (err) {
            setError(apiErrorMessage(err, "E-mail ou senha incorretos."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Entrar"
            subtitle="Use o e-mail e a senha da sua conta."
        >
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {state?.notice && (
                    <p
                        role="status"
                        className="rounded-md bg-ok-tint px-3 py-2 text-sm text-ok"
                    >
                        {state.notice}
                    </p>
                )}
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
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </Field>

                <div>
                    <Field label="Senha">
                        <Input
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Field>
                    <Link
                        to="/esqueci-a-senha"
                        className="mt-2 inline-block text-sm font-medium text-brand-ink hover:underline"
                    >
                        Esqueci a senha
                    </Link>
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    loading={loading}
                    icon={<LogIn className="size-4" />}
                    className="w-full"
                >
                    Entrar
                </Button>

                <p className="text-center text-sm text-muted">
                    Ainda não tem conta?{" "}
                    <Link
                        to="/cadastro"
                        className="font-medium text-brand-ink hover:underline"
                    >
                        Criar conta
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
