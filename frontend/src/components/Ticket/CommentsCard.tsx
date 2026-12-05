import { MessageSquare } from "lucide-react";
import type { Comment } from "../../types/Comment";
import { initials, timeAgo } from "../../lib/format";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import CommentForm from "./CommentForm";

interface Props {
    comments: Comment[];
    draft: string;
    onDraftChange: (value: string) => void;
    onSubmit: (message: string) => Promise<void>;
}

export default function CommentsCard({
    comments,
    draft,
    onDraftChange,
    onSubmit,
}: Props) {
    return (
        <Card title={`Comentários (${comments.length})`} icon={<MessageSquare className="size-4 text-muted" />}>
            <CommentForm
                value={draft}
                onChange={onDraftChange}
                onSubmit={onSubmit}
            />

            {comments.length === 0 ? (
                <EmptyState
                    icon={<MessageSquare className="size-5" />}
                    title="Sem comentários"
                >
                    Responda ao solicitante ou registre o que já foi tentado.
                </EmptyState>
            ) : (
                <ul className="mt-6 space-y-5 border-t border-line pt-6">
                    {comments.map((comment) => (
                        <li key={comment.id} className="flex gap-3">
                            <span
                                aria-hidden
                                className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-xs font-semibold text-brand-ink"
                            >
                                {initials(comment.user.name)}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm">
                                    <span className="font-semibold">
                                        {comment.user.name}
                                    </span>{" "}
                                    <span className="text-muted">
                                        · {timeAgo(comment.created_at)}
                                    </span>
                                </p>
                                <p className="mt-1 whitespace-pre-wrap">
                                    {comment.message}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
