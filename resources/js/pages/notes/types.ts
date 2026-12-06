export interface Note {
    id: number;
    title: string;
    content: string;
    created_at: string;
    updated_at: string;
}

export interface NoteInput {
    title: string;
    content: string;
}

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    total: number;
}

export interface PaginatedNotes {
    data: Note[];
    meta: PaginationMeta;
}
