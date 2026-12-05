export interface Paginated<T> {
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export interface User {
    id: number;
    name: string;
    email: string;
    role?: string;
}
