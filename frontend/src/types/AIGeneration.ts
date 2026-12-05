export interface AIGeneration {
    id: number;
    type: "summary" | "knowledge_article" | "closure_report" | string;
    status: "processing" | "completed" | "failed" | string;
    result: {
        title?: string;
        problem?: string;
        cause?: string;
        solution?: string;
        prevention?: string;
        summary?: string;
    } | null;
    error: string | null;
    created_at: string;
}
