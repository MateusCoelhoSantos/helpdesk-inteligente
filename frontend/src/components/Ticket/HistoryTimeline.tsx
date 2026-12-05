import { History as HistoryIcon } from "lucide-react";
import type { History } from "../../types/History";
import { formatDateTime } from "../../lib/format";
import { Card } from "../ui/Card";

export default function HistoryTimeline({
    histories,
}: {
    histories: History[];
}) {
    return (
        <Card title="Histórico" icon={<HistoryIcon className="size-4 text-muted" />}>
            {histories.length === 0 ? (
                <p className="text-sm text-muted">Nada registrado ainda.</p>
            ) : (
                <ol className="space-y-4">
                    {histories.map((item, index) => (
                        <li key={item.id} className="relative flex gap-3">
                            <span className="relative flex flex-col items-center">
                                <span
                                    className={`mt-1.5 size-2.5 rounded-full ${
                                        item.action === "ai_classification"
                                            ? "bg-brand"
                                            : "bg-line-strong"
                                    }`}
                                />
                                {index < histories.length - 1 && (
                                    <span className="mt-1 w-px flex-1 bg-line" />
                                )}
                            </span>
                            <div className="pb-1">
                                <p className="text-sm">{item.description}</p>
                                <p className="text-xs text-muted">
                                    {formatDateTime(item.created_at)}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
        </Card>
    );
}
