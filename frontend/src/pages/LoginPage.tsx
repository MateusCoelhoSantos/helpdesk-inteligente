import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogIn, Sparkles, Gauge, BookOpenText } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import { Logo } from "../components/layout/Logo";
import { apiErrorMessage } from "../lib/format";

export default function LoginPage() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as { from?: { pathname: string } } | null)
        ?.from?.pathname;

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
        <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
            <aside className="hidden flex-col justify-between bg-shell p-12 text-shell-ink lg:flex">
                <div className="flex items-center gap-3">
                    <Logo className="size-9" />
                    <span className="text-lg font-semibold">
                        HelpDesk Inteligente
                    </span>
                </div>

                <div className="max-w-md">
                    <h2 className="text-4xl leading-tight font-bold tracking-tight">
                        Chamados classificados e resumidos antes de você abrir.
                    </h2>
                    <ul className="mt-8 space-y-4 text-shell-muted">
                        <li className="flex gap-3">
                            <Sparkles className="mt-0.5 size-5 shrink-0 text-[oklch(0.82_0.1_205)]" />
                            A IA local define categoria e prioridade de cada
                            chamado novo.
                        </li>
                        <li className="flex gap-3">
                            <Gauge className="mt-0.5 size-5 shrink-0 text-[oklch(0.82_0.1_205)]" />
                            Resumos e respostas sugeridas para o agente.
                        </li>
                        <li className="flex gap-3">
                            <BookOpenText className="mt-0.5 size-5 shrink-0 text-[oklch(0.82_0.1_205)]" />
                            Cada solução vira artigo na base de conhecimento.
                        </li>
                    </ul>
                </div>

                <p className="text-sm text-shell-muted">
                    Laravel, PostgreSQL e Ollama rodando na sua máquina.
                </p>
            </aside>

            <main className="grid place-items-center px-6 py-12">
                <form
                    onSubmit={handleSubmit}
                    className="w-full max-w-sm space-y-5"
                    noValidate
                >
                    <div className="mb-2 flex items-center gap-2 lg:hidden">
                        <Logo />
                        <span className="font-semibold">
                            HelpDesk Inteligente
                        </span>
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Entrar
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            Use o e-mail e a senha da sua conta.
                        </p>
                    </div>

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

                    <Field label="Senha">
                        <Input
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Field>

                    <Button
                        type="submit"
                        variant="primary"
                        loading={loading}
                        icon={<LogIn className="size-4" />}
                        className="w-full"
                    >
                        Entrar
                    </Button>
                </form>
            </main>
        </div>
    );
}
