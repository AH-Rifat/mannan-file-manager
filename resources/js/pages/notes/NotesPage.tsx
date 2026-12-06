import { useEffect, useState } from "react";
import { Loader2, Plus, Search, StickyNote, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import StatusMessage from "@/components/StatusMessage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { notesApi } from "@/pages/notes/api";
import NoteCard from "@/pages/notes/components/NoteCard";
import NoteFormDialog from "@/pages/notes/components/NoteFormDialog";
import type { Note, PaginationMeta } from "@/pages/notes/types";
import { getErrorMessage } from "@/lib/errors";

export default function NotesPage() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput]);

    useEffect(() => {
        let cancelled = false;

        setLoading(true);
        setLoadError("");

        notesApi
            .list({ page, search })
            .then(({ data }) => {
                if (cancelled) {
                    return;
                }

                if (data.data.length === 0 && page > 1) {
                    setPage(page - 1);
                    return;
                }

                setNotes(data.data);
                setMeta(data.meta);
            })
            .catch((err) => {
                if (!cancelled) {
                    setLoadError(
                        getErrorMessage(err, "Could not load your notes."),
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [page, search, reloadKey]);

    const reload = (): void => setReloadKey((key) => key + 1);

    const openCreateDialog = (): void => {
        setEditingNote(null);
        setDialogOpen(true);
    };

    const openEditDialog = (note: Note): void => {
        setEditingNote(note);
        setDialogOpen(true);
    };

    const handleSaved = (): void => {
        if (!editingNote) {
            setPage(1);
        }
        reload();
    };

    const handleDelete = async (note: Note): Promise<void> => {
        await notesApi.delete(note.id);
        reload();
    };

    const total = meta?.total ?? 0;

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-semibold flex items-center gap-2">
                            <StickyNote className="size-6" />
                            Notes
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {total === 1 ? "1 note" : `${total} notes`}
                        </p>
                    </div>
                    <Button onClick={openCreateDialog}>
                        <Plus className="size-4" />
                        New Note
                    </Button>
                </div>

                <div className="mb-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                            placeholder="Search notes..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="pl-10"
                        />
                        {searchInput && (
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                                onClick={() => setSearchInput("")}
                                aria-label="Clear search"
                            >
                                <X className="size-4" />
                            </Button>
                        )}
                    </div>
                </div>

                {loadError && (
                    <StatusMessage type="error">{loadError}</StatusMessage>
                )}

                {loading ? (
                    <div className="flex justify-center py-16">
                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                    </div>
                ) : notes.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-input px-6 py-16 text-center">
                        <StickyNote className="size-12 mx-auto text-muted-foreground/50 mb-4" />
                        <p className="text-sm text-muted-foreground">
                            {search
                                ? "No notes match your search."
                                : "No notes yet."}
                        </p>
                    </div>
                ) : (
                    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {notes.map((note) => (
                            <li key={note.id}>
                                <NoteCard
                                    note={note}
                                    onDelete={handleDelete}
                                    onEdit={openEditDialog}
                                />
                            </li>
                        ))}
                    </ul>
                )}

                {meta && meta.last_page > 1 && (
                    <div className="mt-6 flex items-center justify-center gap-3">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1 || loading}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            Page {meta.current_page} of {meta.last_page}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page >= meta.last_page || loading}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </Button>
                    </div>
                )}

                <NoteFormDialog
                    open={dialogOpen}
                    note={editingNote}
                    onOpenChange={setDialogOpen}
                    onSaved={handleSaved}
                />
            </main>
        </div>
    );
}
