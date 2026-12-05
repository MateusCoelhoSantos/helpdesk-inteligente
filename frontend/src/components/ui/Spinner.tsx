import { Loader2 } from "lucide-react";

export function Spinner({ label = "Carregando" }: { label?: string }) {
    return (
        <span
            role="status"
            className="inline-flex items-center gap-2 text-sm text-muted"
        >
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {label}…
        </span>
    );
}
