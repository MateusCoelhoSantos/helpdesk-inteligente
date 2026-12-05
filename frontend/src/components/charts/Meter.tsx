/** Um valor contra um limite. A cor da barra indica severidade; o trilho é a mesma cor, bem clara. */
export default function Meter({
    percent,
    tone,
    label,
}: {
    percent: number;
    tone: "ok" | "warn" | "danger";
    label: string;
}) {
    const color = `var(--${tone})`;

    return (
        <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label={label}
            className="h-2 overflow-hidden rounded-full"
            style={{
                background: `color-mix(in oklch, ${color} 20%, var(--surface))`,
            }}
        >
            <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${percent}%`, background: color }}
            />
        </div>
    );
}
