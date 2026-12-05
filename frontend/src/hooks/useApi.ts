import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api/axios";
import { apiErrorMessage } from "../lib/format";

interface State<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
}

/** GET simples com estado de carregamento, erro e recarga manual. */
export function useApi<T>(
    url: string | null,
    params?: Record<string, unknown>,
) {
    const [state, setState] = useState<State<T>>({
        data: null,
        loading: url !== null,
        error: null,
    });

    const paramsKey = JSON.stringify(params ?? {});
    const requestId = useRef(0);

    const load = useCallback(
        async (silent = false) => {
            if (url === null) return;

            const current = ++requestId.current;

            if (!silent) {
                setState((previous) => ({
                    ...previous,
                    loading: true,
                    error: null,
                }));
            }

            try {
                const response = await api.get<T>(url, {
                    params: JSON.parse(paramsKey),
                });

                if (current === requestId.current) {
                    setState({
                        data: response.data,
                        loading: false,
                        error: null,
                    });
                }
            } catch (error) {
                if (current === requestId.current) {
                    setState((previous) => ({
                        data: silent ? previous.data : null,
                        loading: false,
                        error: apiErrorMessage(
                            error,
                            "Não foi possível carregar os dados.",
                        ),
                    }));
                }
            }
        },
        [url, paramsKey],
    );

    useEffect(() => {
        void load();
    }, [load]);

    return { ...state, reload: load };
}
