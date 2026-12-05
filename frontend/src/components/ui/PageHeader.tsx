import type { ReactNode } from "react";

export function PageHeader({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                {description && (
                    <p className="mt-1 max-w-prose text-sm text-muted">
                        {description}
                    </p>
                )}
            </div>
            {action}
        </div>
    );
}
