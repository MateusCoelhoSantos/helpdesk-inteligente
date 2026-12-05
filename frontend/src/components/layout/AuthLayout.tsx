import type { ReactNode } from "react";
import { BookOpenText, Gauge, Sparkles } from "lucide-react";
import { Logo } from "./Logo";

/** Estrutura comum de login, cadastro e recuperação de senha. */
export default function AuthLayout({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle?: string;
    children: ReactNode;
}) {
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
                <div className="w-full max-w-sm">
                    <div className="mb-6 flex items-center gap-2 lg:hidden">
                        <Logo />
                        <span className="font-semibold">
                            HelpDesk Inteligente
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-1 mb-6 text-sm text-muted">
                            {subtitle}
                        </p>
                    )}
                    {!subtitle && <div className="mb-6" />}

                    {children}
                </div>
            </main>
        </div>
    );
}
