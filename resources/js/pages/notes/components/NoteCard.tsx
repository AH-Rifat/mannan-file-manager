import { useState } from "react";
import { Edit, Loader2, Trash2 } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import { formatRelativeTime } from "@/lib/format";
import type { Note } from "@/pages/notes/types";
import StatusMessage from "@/components/StatusMessage";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface NoteCardProps {
    note: Note;
    onDelete: (note: Note) => Promise<void>;
    onEdit: (note: Note) => void;
}

export default function NoteCard({ note, onDelete, onEdit }: NoteCardProps) {
    const [open, setOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const handleOpenChange = (next: boolean): void => {
        if (deleting) {
            return;
        }

        setOpen(next);
        setError("");
    };

    const confirmDelete = async (): Promise<void> => {
        setDeleting(true);
        setError("");

        try {
            await onDelete(note);
        } catch (err) {
            setError(getErrorMessage(err, "Could not delete this note."));
            setDeleting(false);
        }
    };

    const contentPreview = note.content
        ? note.content.slice(0, 120).replace(/\n/g, " ")
        : "No content";

    return (
        <Card className="gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg flex flex-col h-full">
            <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-base truncate flex-1 min-w-0">
                        {note.title}
                    </h3>
                    <AlertDialog open={open} onOpenChange={handleOpenChange}>
                        <AlertDialogTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Delete ${note.title}`}
                                className="text-destructive hover:text-destructive shrink-0"
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))] max-sm:rounded-t-lg">
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Delete this note?
                                </AlertDialogTitle>
                                <AlertDialogDescription className="wrap-break-word">
                                    {note.title} will be permanently removed.
                                    This cannot be undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            {error && (
                                <StatusMessage type="error">
                                    {error}
                                </StatusMessage>
                            )}
                            <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2">
                                <AlertDialogCancel
                                    disabled={deleting}
                                    className="w-full sm:w-auto"
                                >
                                    Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                    className="bg-destructive text-white hover:bg-destructive/90 w-full sm:w-auto"
                                    disabled={deleting}
                                    onClick={(event) => {
                                        event.preventDefault();
                                        void confirmDelete();
                                    }}
                                >
                                    {deleting ? (
                                        <Loader2 className="animate-spin size-4" />
                                    ) : (
                                        <Trash2 className="size-4" />
                                    )}
                                    Delete
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 min-h-12">
                    {contentPreview}
                </p>
            </div>
            <div className="border-t p-3 flex items-center justify-between bg-muted/30">
                <span className="text-xs text-muted-foreground">
                    Updated {formatRelativeTime(note.updated_at)}
                </span>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(note)}
                    aria-label={`Edit ${note.title}`}
                    className="text-muted-foreground hover:text-primary"
                >
                    <Edit className="size-4" />
                </Button>
            </div>
        </Card>
    );
}
