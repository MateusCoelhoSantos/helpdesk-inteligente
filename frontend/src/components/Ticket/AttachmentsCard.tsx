import { useRef, useState } from "react";
import { FileText, Image as ImageIcon, Paperclip, Upload } from "lucide-react";
import type { Attachment } from "../../types/Attachment";
import { API_ORIGIN } from "../../api/axios";
import { timeAgo } from "../../lib/format";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

interface Props {
    attachments: Attachment[];
    onUpload: (file: File) => Promise<void>;
}

const isImage = (name: string) => /\.(jpe?g|png)$/i.test(name);

export default function AttachmentsCard({ attachments, onUpload }: Props) {
    const input = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    async function handleFile(file: File | undefined) {
        if (!file) return;
        setUploading(true);
        try {
            await onUpload(file);
        } finally {
            setUploading(false);
            if (input.current) input.current.value = "";
        }
    }

    return (
        <Card
            title="Anexos"
            icon={<Paperclip className="size-4 text-muted" />}
            action={
                <>
                    <input
                        ref={input}
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                        className="sr-only"
                        tabIndex={-1}
                        aria-label="Escolher arquivo"
                        onChange={(e) => handleFile(e.target.files?.[0])}
                    />
                    <Button
                        size="sm"
                        loading={uploading}
                        onClick={() => input.current?.click()}
                        icon={<Upload className="size-4" />}
                    >
                        Anexar
                    </Button>
                </>
            }
        >
            {attachments.length === 0 ? (
                <p className="text-sm text-muted">
                    Nenhum anexo. Aceita JPG, PNG, PDF e DOC de até 5 MB.
                </p>
            ) : (
                <ul className="space-y-3">
                    {attachments.map((attachment) => (
                        <li key={attachment.id}>
                            <a
                                href={`${API_ORIGIN}/storage/${attachment.file_path}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-3 rounded-md border border-line px-3 py-2 transition-colors hover:border-line-strong hover:bg-surface-2"
                            >
                                {isImage(attachment.original_name) ? (
                                    <ImageIcon className="size-5 shrink-0 text-muted" />
                                ) : (
                                    <FileText className="size-5 shrink-0 text-muted" />
                                )}
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium">
                                        {attachment.original_name}
                                    </span>
                                    <span className="block text-xs text-muted">
                                        {attachment.user.name} ·{" "}
                                        {timeAgo(attachment.created_at)}
                                    </span>
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
