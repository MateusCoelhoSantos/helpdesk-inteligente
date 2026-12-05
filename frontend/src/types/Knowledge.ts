export interface KnowledgeArticle {
    id: number;
    ticket_id: number | null;
    title: string;
    problem: string;
    cause: string;
    solution: string;
    prevention: string;
    created_at: string;
}

export interface ClosureReport {
    incident_summary: string;
    root_cause: string;
    solution: string;
    lessons_learned: string;
}
