import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api/axios";
import type { AIGeneration } from "../types/AIGeneration";

const INTERVAL_MS = 3000;
const MAX_ATTEMPTS = 60; // ~3 minutos

type Phase = "idle" | "waiting" | "timeout";

/**
 * Jobs de IA rodam na fila do Laravel: o POST/GET só agenda o trabalho.
 * Este hook consulta /ai-generations até aparecer uma geração nova do tipo
 * pedido que não esteja mais em "processing".
 */
export function useAiJob(
    ticketId: string,
    type: AIGeneration["type"],
    generations: AIGeneration[],
    onSettled: () => Promise<void> | void,
) {
    const [phase, setPhase] = useState<Phase>("idle");
    const baseline = useRef(0);
    const attempts = useRef(0);
    const timer = useRef<number | undefined>(undefined);
    const settled = useRef(onSettled);

    useEffect(() => {
        settled.current = onSettled;
    }, [onSettled]);

    const stop = useCallback(() => {
        window.clearTimeout(timer.current);
    }, []);

    useEffect(() => stop, [stop]);

    const start = useCallback(() => {
        stop();
        baseline.current = Math.max(
            0,
            ...generations.filter((g) => g.type === type).map((g) => g.id),
        );
        attempts.current = 0;
        setPhase("waiting");

        const tick = async () => {
            attempts.current += 1;

            try {
                const response = await api.get<{ data: AIGeneration[] }>(
                    `/tickets/${ticketId}/ai-generations`,
                );

                const fresh = response.data.data.find(
                    (g) =>
                        g.type === type &&
                        g.id > baseline.current &&
                        g.status !== "processing",
                );

                if (fresh) {
                    setPhase("idle");
                    await settled.current();
                    return;
                }
            } catch {
                // Falha de rede momentânea: tenta de novo no próximo ciclo.
            }

            if (attempts.current >= MAX_ATTEMPTS) {
                setPhase("timeout");
                return;
            }

            timer.current = window.setTimeout(tick, INTERVAL_MS);
        };

        timer.current = window.setTimeout(tick, INTERVAL_MS);
    }, [generations, stop, ticketId, type]);

    return { phase, start };
}
