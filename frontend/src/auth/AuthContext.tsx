import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import api, { TOKEN_KEY } from "../api/axios";
import type { User } from "../types/Api";

interface AuthValue {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    updateUser: (user: User) => void;
    logout: () => Promise<void>;
}

export interface RegisterData {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(
        () => !!localStorage.getItem(TOKEN_KEY),
    );

    useEffect(() => {
        if (!localStorage.getItem(TOKEN_KEY)) return;

        api.get<User>("/user")
            .then((response) => setUser(response.data))
            .catch(() => localStorage.removeItem(TOKEN_KEY))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const onUnauthorized = () => setUser(null);
        window.addEventListener("helpdesk:unauthorized", onUnauthorized);

        return () =>
            window.removeEventListener(
                "helpdesk:unauthorized",
                onUnauthorized,
            );
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const response = await api.post<{ token: string; user: User }>(
            "/login",
            { email, password },
        );

        localStorage.setItem(TOKEN_KEY, response.data.token);
        setUser(response.data.user);
    }, []);

    const register = useCallback(async (data: RegisterData) => {
        const response = await api.post<{ token: string; user: User }>(
            "/register",
            data,
        );

        localStorage.setItem(TOKEN_KEY, response.data.token);
        setUser(response.data.user);
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.post("/logout");
        } catch {
            // Sessão já inválida no servidor: seguimos com o logout local.
        }

        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, loading, login, register, updateUser: setUser, logout }),
        [user, loading, login, register, logout],
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth precisa estar dentro de <AuthProvider>");
    }

    return context;
}
