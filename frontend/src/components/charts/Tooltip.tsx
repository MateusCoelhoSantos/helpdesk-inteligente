import type { ReactNode } from "react";

/** Caixa de leitura do gráfico: valor em destaque, nome em segundo plano. */
export function TooltipBox({
    x,
    y,
    children,
}: {
    x: number;
    y: number;
    children: ReactNode;
}) {
    return (
        <div
            role="presentation"
            className="pointer-events-none absolute z-10 min-w-36 rounded-md border border-line-strong bg-surface px-3 py-2 text-xs shadow-lg shadow-black/10"
            style={{ left: x, top: y }}
        >
            {children}
        </div>
    );
}
