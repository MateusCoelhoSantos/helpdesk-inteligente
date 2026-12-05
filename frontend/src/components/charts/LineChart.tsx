import { useEffect, useMemo, useRef, useState } from "react";
import { Table2, LineChart as LineIcon } from "lucide-react";
import { TooltipBox } from "./Tooltip";

export interface Series {
    key: string;
    label: string;
    color: string;
    values: number[];
}

interface Props {
    /** Rótulos do eixo X (um por ponto), no formato ISO yyyy-mm-dd. */
    dates: string[];
    series: Series[];
    ariaLabel: string;
    height?: number;
}

const margin = { top: 12, right: 16, bottom: 28, left: 32 };

const dayMonth = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
});
const longDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
});

const parse = (iso: string) => new Date(`${iso}T12:00:00`);

/** Teto do eixo Y com 4 intervalos de número inteiro "redondo" (1, 2, 5 × 10ⁿ). */
function niceMax(value: number): number {
    const raw = Math.max(1, Math.ceil(value / 4));
    const exp = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].find((m) => raw <= m * exp)! * exp;
    return step * 4;
}

export default function LineChart({
    dates,
    series,
    ariaLabel,
    height = 240,
}: Props) {
    const wrapper = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(640);
    const [hover, setHover] = useState<number | null>(null);
    const [table, setTable] = useState(false);

    useEffect(() => {
        if (!wrapper.current) return;
        const observer = new ResizeObserver(([entry]) =>
            setWidth(Math.max(280, entry.contentRect.width)),
        );
        observer.observe(wrapper.current);
        return () => observer.disconnect();
    }, []);

    const geometry = useMemo(() => {
        const plotW = width - margin.left - margin.right;
        const plotH = height - margin.top - margin.bottom;
        const max = niceMax(
            Math.max(0, ...series.flatMap((s) => s.values)),
        );
        const x = (i: number) =>
            margin.left +
            (dates.length === 1 ? plotW / 2 : (i / (dates.length - 1)) * plotW);
        const y = (v: number) => margin.top + plotH - (v / max) * plotH;
        const ticks = [0, 1, 2, 3, 4].map((t) => (max / 4) * t);
        return { plotW, plotH, max, x, y, ticks };
    }, [width, height, series, dates.length]);

    const labelEvery = Math.ceil(dates.length / Math.max(2, Math.floor(width / 80)));

    function nearest(clientX: number, rect: DOMRect) {
        const rel = clientX - rect.left - margin.left;
        const i = Math.round(
            (rel / geometry.plotW) * (dates.length - 1),
        );
        return Math.min(dates.length - 1, Math.max(0, i));
    }

    function onKey(e: React.KeyboardEvent) {
        if (e.key === "ArrowRight")
            setHover((h) => Math.min(dates.length - 1, (h ?? -1) + 1));
        else if (e.key === "ArrowLeft")
            setHover((h) => Math.max(0, (h ?? dates.length) - 1));
        else if (e.key === "Escape") setHover(null);
        else return;
        e.preventDefault();
    }

    const total = (s: Series) => s.values.reduce((a, b) => a + b, 0);

    return (
        <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {series.map((s) => (
                        <li key={s.key} className="flex items-center gap-2">
                            <span
                                aria-hidden
                                className="h-0.5 w-4 rounded-full"
                                style={{ background: s.color, height: 2 }}
                            />
                            <span className="text-muted">{s.label}</span>
                            <span className="font-semibold">{total(s)}</span>
                        </li>
                    ))}
                </ul>
                <button
                    onClick={() => setTable((t) => !t)}
                    aria-pressed={table}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-surface-2 hover:text-ink"
                >
                    {table ? (
                        <LineIcon className="size-3.5" />
                    ) : (
                        <Table2 className="size-3.5" />
                    )}
                    {table ? "Ver gráfico" : "Ver como tabela"}
                </button>
            </div>

            {table ? (
                <div className="max-h-60 overflow-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="sticky top-0 bg-surface text-xs text-muted">
                            <tr>
                                <th className="py-2 pr-3 font-medium">Dia</th>
                                {series.map((s) => (
                                    <th
                                        key={s.key}
                                        className="px-3 py-2 text-right font-medium"
                                    >
                                        {s.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {dates.map((d, i) => (
                                <tr key={d} className="border-t border-line">
                                    <td className="py-1.5 pr-3 text-muted">
                                        {dayMonth.format(parse(d))}
                                    </td>
                                    {series.map((s) => (
                                        <td
                                            key={s.key}
                                            className="px-3 py-1.5 text-right"
                                        >
                                            {s.values[i]}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div ref={wrapper} className="relative">
                    <svg
                        width={width}
                        height={height}
                        role="img"
                        aria-label={ariaLabel}
                        tabIndex={0}
                        onKeyDown={onKey}
                        onBlur={() => setHover(null)}
                        onPointerMove={(e) =>
                            setHover(
                                nearest(
                                    e.clientX,
                                    e.currentTarget.getBoundingClientRect(),
                                ),
                            )
                        }
                        onPointerLeave={() => setHover(null)}
                        className="block touch-pan-y rounded-sm"
                    >
                        {geometry.ticks.map((t) => (
                            <g key={t}>
                                <line
                                    x1={margin.left}
                                    x2={width - margin.right}
                                    y1={geometry.y(t)}
                                    y2={geometry.y(t)}
                                    stroke={t === 0 ? "var(--axis)" : "var(--grid)"}
                                    strokeWidth={1}
                                />
                                <text
                                    x={margin.left - 8}
                                    y={geometry.y(t) + 4}
                                    textAnchor="end"
                                    className="fill-muted text-[11px]"
                                >
                                    {t}
                                </text>
                            </g>
                        ))}

                        {dates.map((d, i) =>
                            i % labelEvery === 0 ? (
                                <text
                                    key={d}
                                    x={geometry.x(i)}
                                    y={height - 8}
                                    textAnchor="middle"
                                    className="fill-muted text-[11px]"
                                >
                                    {dayMonth.format(parse(d))}
                                </text>
                            ) : null,
                        )}

                        {hover !== null && (
                            <line
                                x1={geometry.x(hover)}
                                x2={geometry.x(hover)}
                                y1={margin.top}
                                y2={height - margin.bottom}
                                stroke="var(--axis)"
                                strokeWidth={1}
                            />
                        )}

                        {series.map((s) => (
                            <path
                                key={s.key}
                                d={s.values
                                    .map(
                                        (v, i) =>
                                            `${i === 0 ? "M" : "L"}${geometry.x(i)},${geometry.y(v)}`,
                                    )
                                    .join(" ")}
                                fill="none"
                                stroke={s.color}
                                strokeWidth={2}
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                        ))}

                        {series.map((s) => {
                            const i = hover ?? s.values.length - 1;
                            return (
                                <circle
                                    key={s.key}
                                    cx={geometry.x(i)}
                                    cy={geometry.y(s.values[i])}
                                    r={4}
                                    fill={s.color}
                                    stroke="var(--surface)"
                                    strokeWidth={2}
                                />
                            );
                        })}
                    </svg>

                    {hover !== null && (
                        <TooltipBox
                            x={Math.min(
                                Math.max(geometry.x(hover) + 12, 8),
                                width - 160,
                            )}
                            y={8}
                        >
                            <p className="mb-1.5 text-muted">
                                {longDate.format(parse(dates[hover]))}
                            </p>
                            {series.map((s) => (
                                <p
                                    key={s.key}
                                    className="flex items-center gap-2"
                                >
                                    <span
                                        aria-hidden
                                        className="w-3.5 rounded-full"
                                        style={{
                                            background: s.color,
                                            height: 2,
                                        }}
                                    />
                                    <span className="text-sm font-semibold">
                                        {s.values[hover]}
                                    </span>
                                    <span className="text-muted">
                                        {s.label}
                                    </span>
                                </p>
                            ))}
                        </TooltipBox>
                    )}
                </div>
            )}
        </div>
    );
}
