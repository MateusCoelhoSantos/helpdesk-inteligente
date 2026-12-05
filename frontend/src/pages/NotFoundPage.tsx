import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Compass } from "lucide-react";

export default function NotFoundPage() {
    return (
        <EmptyState
            icon={<Compass className="size-5" />}
            title="Página não encontrada"
            action={
                <Link to="/">
                    <Button variant="primary">Voltar ao painel</Button>
                </Link>
            }
        >
            O endereço não existe ou foi movido.
        </EmptyState>
    );
}
