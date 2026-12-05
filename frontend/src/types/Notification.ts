export interface AppNotification {
    id: number;
    title: string;
    message: string;
    read: boolean | number;
    created_at: string;
    ticket_url: string | null;
}
