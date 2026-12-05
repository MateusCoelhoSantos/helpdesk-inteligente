const dateTime = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
});

const fullDateTime = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
});

export function formatDateTime(iso: string): string {
    return dateTime.format(new Date(iso));
}

export function formatFullDateTime(iso: string): string {
    return fullDateTime.format(new Date(iso));
}

const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

export function timeAgo(iso: string): string {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    const abs = Math.abs(diff);

    if (abs < 60) return "agora";
    if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
    if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");

    return dateTime.format(new Date(iso));
}

export function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");
}

/** Mensagem de erro amigável a partir de uma resposta da API Laravel. */
export function apiErrorMessage(error: unknown, fallback: string): string {
    const response = (
        error as {
            response?: {
                status?: number;
                data?: {
                    message?: string;
                    errors?: Record<string, string[]>;
                };
            };
        }
    )?.response;

    if (!response) {
        return "Não consegui falar com o servidor. Verifique se a API está rodando.";
    }

    const firstValidation = response.data?.errors
        ? Object.values(response.data.errors)[0]?.[0]
        : undefined;

    return firstValidation ?? response.data?.message ?? fallback;
}

/** Erros de validação do Laravel (422) como { campo: "mensagem" }. */
export function fieldErrors(error: unknown): Record<string, string> {
    const errors = (
        error as { response?: { data?: { errors?: Record<string, string[]> } } }
    )?.response?.data?.errors;

    if (!errors) return {};

    return Object.fromEntries(
        Object.entries(errors).map(([key, messages]) => [key, messages[0]]),
    );
}

/** 90 -> "1 h 30 min"; 1500 -> "1 d 1 h". */
export function formatDuration(totalMinutes: number): string {
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;

    if (days > 0) return hours ? `${days} d ${hours} h` : `${days} d`;
    if (hours > 0) return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
    return `${minutes} min`;
}
