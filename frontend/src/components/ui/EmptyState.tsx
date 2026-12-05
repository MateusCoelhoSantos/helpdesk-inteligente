import type { ReactNode } from "react";

export function EmptyState({
    icon,
    title,
    children,
    action,
}: {
    icon: ReactNode;
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-surface-2 text-muted">
                {icon}
            </span>
            <p className="font-semibold">{title}</p>
            {children && (
                <p className="max-w-sm text-sm text-muted">{children}</p>
            )}
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}
