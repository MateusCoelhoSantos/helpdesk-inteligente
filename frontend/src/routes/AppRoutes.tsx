import { BrowserRouter, Route, Routes } from "react-router-dom";
import RequireAuth from "../auth/RequireAuth";
import AppShell from "../components/layout/AppShell";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import ProfilePage from "../pages/ProfilePage";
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
                <Route path="/cadastro" element={<RegisterPage />} />
                <Route path="/esqueci-a-senha" element={<ForgotPasswordPage />} />
                <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

                <Route element={<RequireAuth />}>
                    <Route element={<AppShell />}>
                        <Route index element={<DashboardPage />} />
                        <Route path="chamados" element={<TicketsPage />} />
                        <Route path="chamados/novo" element={<NewTicketPage />} />
                        <Route path="chamados/:id" element={<TicketDetailsPage />} />
                        <Route path="conhecimento" element={<KnowledgePage />} />
                        <Route path="notificacoes" element={<NotificationsPage />} />
                        <Route path="conta" element={<ProfilePage />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
