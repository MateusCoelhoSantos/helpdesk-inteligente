import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface ToastItem {
    id: number;
    tone: "ok" | "error";
    message: string;
}

interface ToastValue {
    success: (message: string) => void;
    error: (message: string) => void;
}

const ToastContext = createContext<ToastValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<ToastItem[]>([]);

    const dismiss = useCallback((id: number) => {
        setItems((current) => current.filter((item) => item.id !== id));
    }, []);

    const push = useCallback(
        (tone: ToastItem["tone"], message: string) => {
            const id = Date.now() + Math.random();
            setItems((current) => [...current, { id, tone, message }]);
            window.setTimeout(() => dismiss(id), 5000);
        },
        [dismiss],
    );

    const value = useMemo(
        () => ({
            success: (message: string) => push("ok", message),
            error: (message: string) => push("error", message),
        }),
        [push],
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div
                aria-live="polite"
                className="fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
            >
                {items.map((item) => (
                    <div
                        key={item.id}
                        role={item.tone === "error" ? "alert" : "status"}
                        className="rise flex items-start gap-3 rounded-lg border border-line-strong bg-surface p-3 text-sm shadow-lg shadow-black/10"
                    >
                        {item.tone === "ok" ? (
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" />
                        ) : (
                            <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" />
                        )}
                        <p className="flex-1">{item.message}</p>
                        <button
                            onClick={() => dismiss(item.id)}
                            aria-label="Fechar aviso"
                            className="text-muted hover:text-ink"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastValue {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error("useToast precisa estar dentro de <ToastProvider>");
    }

    return context;
}
