import type { ReactNode } from "react";

export function Card({
    title,
    action,
    icon,
    children,
    className = "",
}: {
    title?: string;
    action?: ReactNode;
    icon?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={`rounded-lg border border-line bg-surface ${className}`}
        >
            {title && (
                <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-5 py-3">
                    <h2 className="flex items-center gap-2 text-base font-semibold">
                        {icon}
                        {title}
                    </h2>
                    {action}
                </header>
            )}
            <div className="p-5">{children}</div>
        </section>
    );
}
