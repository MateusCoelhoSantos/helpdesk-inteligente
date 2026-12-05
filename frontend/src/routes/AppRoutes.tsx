import { BrowserRouter, Route, Routes } from "react-router-dom";
import RequireAuth from "../auth/RequireAuth";
import AppShell from "../components/layout/AppShell";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import TicketsPage from "../pages/TicketsPage";
import NewTicketPage from "../pages/NewTicketPage";
import TicketDetailsPage from "../pages/TicketDetailsPage";
import KnowledgePage from "../pages/KnowledgePage";
import NotificationsPage from "../pages/NotificationsPage";
import NotFoundPage from "../pages/NotFoundPage";

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route element={<RequireAuth />}>
                    <Route element={<AppShell />}>
                        <Route index element={<DashboardPage />} />
                        <Route path="chamados" element={<TicketsPage />} />
                        <Route path="chamados/novo" element={<NewTicketPage />} />
                        <Route path="chamados/:id" element={<TicketDetailsPage />} />
                        <Route path="conhecimento" element={<KnowledgePage />} />
                        <Route path="notificacoes" element={<NotificationsPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
