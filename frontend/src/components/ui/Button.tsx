import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    loading?: boolean;
    icon?: ReactNode;
    size?: "md" | "sm";
}

const variants: Record<Variant, string> = {
    primary:
        "bg-brand text-white hover:bg-brand-hover disabled:hover:bg-brand dark:text-shell",
    secondary:
        "border border-line-strong bg-surface text-ink hover:bg-surface-2",
    ghost: "text-muted hover:bg-surface-2 hover:text-ink",
    danger: "border border-line-strong bg-surface text-danger hover:bg-danger-tint",
};

export function Button({
    variant = "secondary",
    loading = false,
    icon,
    size = "md",
    className = "",
    children,
    disabled,
    ...rest
}: Props) {
    return (
        <button
            {...rest}
            disabled={disabled || loading}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                size === "sm" ? "h-8 px-3 text-sm" : "h-10 px-4 text-sm"
            } ${variants[variant]} ${className}`}
        >
            {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
                icon
            )}
            {children}
        </button>
    );
}
