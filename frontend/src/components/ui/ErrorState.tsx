import { RefreshCw, WifiOff } from "lucide-react";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

export function ErrorState({
    message,
    onRetry,
}: {
    message: string;
    onRetry?: () => void;
}) {
    return (
        <EmptyState
            icon={<WifiOff className="size-5" />}
            title="Algo deu errado"
            action={
                onRetry && (
                    <Button
                        onClick={onRetry}
                        icon={<RefreshCw className="size-4" />}
                    >
                        Tentar de novo
                    </Button>
                )
            }
        >
            {message}
        </EmptyState>
    );
}
