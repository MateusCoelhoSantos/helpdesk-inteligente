import { useState, type FormEvent } from "react";
import { KeyRound, Save } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field, Input } from "../components/ui/Field";
import { PageHeader } from "../components/ui/PageHeader";
import { useToast } from "../components/ui/Toast";
import { apiErrorMessage, fieldErrors } from "../lib/format";
import type { User } from "../types/Api";

function ProfileForm() {
    const { user, updateUser } = useAuth();
    const toast = useToast();
    const [name, setName] = useState(user?.name ?? "");
    const [email, setEmail] = useState(user?.email ?? "");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);

    const dirty = name !== user?.name || email !== user?.email;

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const response = await api.put<{ user: User }>("/profile", {
                name,
                email,
            });
            updateUser(response.data.user);
            toast.success("Cadastro atualizado.");
        } catch (err) {
            const fields = fieldErrors(err);
            if (Object.keys(fields).length > 0) setErrors(fields);
            else toast.error(apiErrorMessage(err, "Não foi possível salvar."));
        } finally {
            setSaving(false);
        }
    }

    return (
        <Card title="Dados da conta">
            <form onSubmit={handleSubmit} className="max-w-md space-y-5" noValidate>
                <Field label="Nome" error={errors.name}>
                    <Input
                        value={name}
                        autoComplete="name"
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </Field>
                <Field label="E-mail" error={errors.email}>
                    <Input
                        type="email"
                        value={email}
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </Field>
                <div className="flex items-center gap-4">
                    <Button
                        type="submit"
                        variant="primary"
                        loading={saving}
                        disabled={!dirty}
                        icon={<Save className="size-4" />}
                    >
                        Salvar alterações
                    </Button>
                    <span className="text-sm text-muted">
                        Perfil: {user?.role === "admin" ? "Administrador" : "Usuário"}
                    </span>
                </div>
            </form>
        </Card>
    );
}

function PasswordForm() {
    const toast = useToast();
    const empty = { current_password: "", password: "", password_confirmation: "" };
    const [form, setForm] = useState(empty);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);

    const set =
        (key: keyof typeof empty) =>
        (e: React.ChangeEvent<HTMLInputElement>) =>
            setForm((f) => ({ ...f, [key]: e.target.value }));

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setErrors({});

        if (form.password !== form.password_confirmation) {
            setErrors({ password_confirmation: "As senhas não são iguais." });
            return;
        }

        setSaving(true);
        try {
            await api.put("/profile/password", form);
            setForm(empty);
            toast.success("Senha alterada. Outros dispositivos precisarão entrar de novo.");
        } catch (err) {
            const fields = fieldErrors(err);
            if (Object.keys(fields).length > 0) setErrors(fields);
            else toast.error(apiErrorMessage(err, "Não foi possível alterar a senha."));
        } finally {
            setSaving(false);
        }
    }

    return (
        <Card title="Alterar senha">
            <form onSubmit={handleSubmit} className="max-w-md space-y-5" noValidate>
                <Field label="Senha atual" error={errors.current_password}>
                    <Input
                        type="password"
                        autoComplete="current-password"
                        value={form.current_password}
                        onChange={set("current_password")}
                        required
                    />
                </Field>
                <Field
                    label="Nova senha"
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
                    label="Repita a nova senha"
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
                    loading={saving}
                    icon={<KeyRound className="size-4" />}
                >
                    Alterar senha
                </Button>
            </form>
        </Card>
    );
}

export default function ProfilePage() {
    return (
        <div className="rise mx-auto max-w-3xl space-y-4">
            <PageHeader
                title="Minha conta"
                description="Atualize seus dados e a senha de acesso."
            />
            <ProfileForm />
            <PasswordForm />
        </div>
    );
}
