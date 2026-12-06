import api from "@/lib/api";
import type { Note, NoteInput, PaginatedNotes } from "./types";

interface ListParams {
    page: number;
    search: string;
}

export const notesApi = {
    list: (params: ListParams) =>
        api.get<PaginatedNotes>("/api/notes", { params }),
    create: (input: NoteInput) =>
        api.post<{ data: Note }>("/api/notes", input),
    update: (id: number, input: NoteInput) =>
        api.put<{ data: Note }>(`/api/notes/${id}`, input),
    delete: (id: number) => api.delete(`/api/notes/${id}`),
};
