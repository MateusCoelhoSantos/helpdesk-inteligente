import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    BellRing,
    BookOpenText,
    LayoutDashboard,
    LogOut,
    Menu,
    PlusCircle,
    Settings,
    Ticket,
    X,
} from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import api from "../../api/axios";
import { initials } from "../../lib/format";
import type { AppNotification } from "../../types/Notification";
import { Logo } from "./Logo";

export default function AppShell() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [open, setOpen] = useState(false);
    const [unread, setUnread] = useState(0);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        let active = true;

        const load = () =>
            api
                .get<{ data: AppNotification[] }>("/notifications")
                .then((response) => {
                    if (!active) return;
                    setUnread(
                        response.data.data.filter((n) => !n.read).length,
                    );
                })
                .catch(() => undefined);

        void load();
        const timer = window.setInterval(load, 60_000);
        window.addEventListener("helpdesk:notifications", load);

        return () => {
            active = false;
            window.clearInterval(timer);
            window.removeEventListener("helpdesk:notifications", load);
        };
    }, []);

    const links = [
        { to: "/", label: "Painel", icon: LayoutDashboard, end: true },
        { to: "/chamados", label: "Chamados", icon: Ticket, end: false },
        { to: "/chamados/novo", label: "Novo chamado", icon: PlusCircle, end: true },
        { to: "/conhecimento", label: "Base de conhecimento", icon: BookOpenText, end: false },
        { to: "/notificacoes", label: "Notificações", icon: BellRing, end: false, badge: unread },
        { to: "/conta", label: "Minha conta", icon: Settings, end: false },
    ];

    const sidebar = (
        <div className="flex h-full flex-col bg-shell text-shell-ink">
            <div className="flex h-16 items-center gap-3 px-5">
                <Logo />
                <span className="font-semibold tracking-tight">
                    HelpDesk Inteligente
                </span>
            </div>

            <nav aria-label="Principal" className="flex-1 space-y-1 px-3 py-2">
                {links.map(({ to, label, icon: Icon, end, badge }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${
                                isActive
                                    ? "bg-shell-2 text-white"
                                    : "text-shell-muted hover:bg-shell-2/60 hover:text-white"
                            }`
                        }
                    >
                        <Icon className="size-[18px]" aria-hidden />
                        <span className="flex-1">{label}</span>
                        {!!badge && (
                            <span className="grid min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white dark:text-shell">
                                {badge}
                                <span className="sr-only"> não lidas</span>
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="border-t border-white/10 p-3">
                <div className="flex items-center gap-3 rounded-md px-2 py-2">
                    <span
                        aria-hidden
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-shell-2 text-sm font-semibold"
                    >
                        {initials(user?.name ?? "?")}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{user?.name}</p>
                        <p className="truncate text-xs text-shell-muted">
                            {user?.email}
                        </p>
                    </div>
                    <button
                        onClick={async () => {
                            await logout();
                            navigate("/login");
                        }}
                        aria-label="Sair"
                        title="Sair"
                        className="grid size-9 place-items-center rounded-md text-shell-muted hover:bg-shell-2 hover:text-white"
                    >
                        <LogOut className="size-[18px]" />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
            <aside className="sticky top-0 hidden h-screen lg:block">
                {sidebar}
            </aside>

            <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
                <div className="flex items-center gap-2 font-semibold">
                    <Logo className="size-7" />
                    HelpDesk Inteligente
                </div>
                <button
                    onClick={() => setOpen(true)}
                    aria-label="Abrir menu"
                    className="grid size-10 place-items-center rounded-md hover:bg-surface-2"
                >
                    <Menu className="size-5" />
                </button>
            </div>

            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button
                        aria-label="Fechar menu"
                        className="absolute inset-0 bg-black/50"
                        onClick={() => setOpen(false)}
                    />
                    <div className="rise absolute inset-y-0 left-0 w-72">
                        {sidebar}
                        <button
                            onClick={() => setOpen(false)}
                            aria-label="Fechar menu"
                            className="absolute top-4 right-3 grid size-9 place-items-center rounded-md text-shell-muted hover:bg-shell-2"
                        >
                            <X className="size-5" />
                        </button>
                    </div>
                </div>
            )}

            <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">
                <div className="mx-auto max-w-6xl">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
