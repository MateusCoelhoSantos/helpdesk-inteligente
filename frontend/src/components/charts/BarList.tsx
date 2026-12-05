import { useState } from "react";
import { TooltipBox } from "./Tooltip";

export interface BarItem {
    key: string;
    label: string;
    value: number;
}

/**
 * Barras horizontais de uma cor só, uma por linha, alinhadas na mesma base.
 * O valor aparece na ponta; a participação no total fica no tooltip.
 */
export default function BarList({
    items,
    unit,
    ariaLabel,
}: {
    items: BarItem[];
    unit: [string, string];
    ariaLabel: string;
}) {
    const [active, setActive] = useState<{
        key: string;
        x: number;
        y: number;
    } | null>(null);

    const max = Math.max(1, ...items.map((i) => i.value));
    const total = items.reduce((sum, i) => sum + i.value, 0);

    return (
        <ul
            aria-label={ariaLabel}
            className="relative space-y-2.5"
            onPointerLeave={() => setActive(null)}
        >
            {items.map((item) => {
                return (
                    <li
                        key={item.key}
                        tabIndex={0}
                        className="grid grid-cols-[9.5rem_1fr_2rem] items-center gap-3 rounded-sm text-sm"
                        onPointerMove={(e) => {
                            const box = e.currentTarget.parentElement!.getBoundingClientRect();
                            setActive({
                                key: item.key,
                                x: e.clientX - box.left + 12,
                                y: e.clientY - box.top + 12,
                            });
                        }}
                        onFocus={(e) =>
                            setActive({
                                key: item.key,
                                x: e.currentTarget.offsetWidth / 2,
                                y: e.currentTarget.offsetTop + 24,
                            })
                        }
                        onBlur={() => setActive(null)}
                    >
                        <span className="truncate text-muted">{item.label}</span>
                        <span className="flex h-3 items-center">
                            <span
                                className="h-3 rounded-r-[4px] transition-[filter,width] duration-300"
                                style={{
                                    width: `${(item.value / max) * 100}%`,
                                    minWidth: item.value > 0 ? 4 : 0,
                                    background: "var(--seq)",
                                    filter:
                                        active?.key === item.key
                                            ? "brightness(1.15)"
                                            : undefined,
                                }}
                            />
                        </span>
                        <span className="text-right font-semibold">
                            {item.value}
                        </span>
                    </li>
                );
            })}

            {active && (
                <TooltipBox x={active.x} y={active.y}>
                    {(() => {
                        const item = items.find((i) => i.key === active.key)!;
                        const share = total
                            ? Math.round((item.value / total) * 100)
                            : 0;
                        return (
                            <>
                                <p>
                                    <span className="text-sm font-semibold">
                                        {item.value}
                                    </span>{" "}
                                    <span className="text-muted">
                                        {item.value === 1 ? unit[0] : unit[1]}
                                    </span>
                                </p>
                                <p className="text-muted">
                                    {item.label} · {share}% do total
                                </p>
                            </>
                        );
                    })()}
                </TooltipBox>
            )}
        </ul>
    );
}
