import axios from "axios";

export const TOKEN_KEY = "helpdesk.token";

const baseUrl = (
    import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

export const API_ORIGIN = baseUrl;

const api = axios.create({
    baseURL: `${baseUrl}/api/v1`,
    headers: {
        Accept: "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

/** Token expirado ou inválido: limpa a sessão e volta para o login. */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isLogin = error.config?.url === "/login";

        if (error.response?.status === 401 && !isLogin) {
            localStorage.removeItem(TOKEN_KEY);
            window.dispatchEvent(new Event("helpdesk:unauthorized"));
        }

        return Promise.reject(error);
    },
);

export default api;
