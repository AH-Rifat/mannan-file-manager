import { useEffect, useState } from "react";
import { Edit, Loader2 } from "lucide-react";
import StatusMessage from "@/components/StatusMessage";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { notesApi } from "@/pages/notes/api";
import type { Note, NoteInput } from "@/pages/notes/types";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";

interface NoteFormDialogProps {
    open: boolean;
    note: Note | null;
    onOpenChange: (open: boolean) => void;
    onSaved: () => void;
}

export default function NoteFormDialog({
    open,
    note,
    onOpenChange,
    onSaved,
}: NoteFormDialogProps) {
    const [formData, setFormData] = useState<NoteInput>({
        title: "",
        content: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    useEffect(() => {
        if (open) {
            setFormData({
                title: note?.title ?? "",
                content: note?.content ?? "",
            });
            setSubmitError("");
        }
    }, [open, note]);

    const handleSubmit = async (
        event: React.SubmitEvent<HTMLFormElement>,
    ): Promise<void> => {
        event.preventDefault();
        setSubmitting(true);
        setSubmitError("");

        try {
            if (note) {
                await notesApi.update(note.id, formData);
            } else {
                await notesApi.create(formData);
            }
            onSaved();
            onOpenChange(false);
        } catch (err) {
            setSubmitError(
                getFieldErrors(err).title ??
                    getErrorMessage(
                        err,
                        note
                            ? "Could not update note."
                            : "Could not create note.",
                    ),
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle>{note ? "Edit Note" : "New Note"}</DialogTitle>
                    <DialogDescription>
                        {note
                            ? "Update your note. Changes will be saved automatically."
                            : "Create a new note. Title is required."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4 py-4">
                        {submitError && (
                            <StatusMessage type="error">
                                {submitError}
                            </StatusMessage>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        title: e.target.value,
                                    })
                                }
                                placeholder="Note title"
                                required
                                maxLength={255}
                                disabled={submitting}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="content">Content</Label>
                            <Textarea
                                id="content"
                                value={formData.content}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        content: e.target.value,
                                    })
                                }
                                placeholder="Write your note here..."
                                rows={10}
                                className="resize-y min-h-50"
                                disabled={submitting}
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={submitting || !formData.title.trim()}
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Edit className="size-4" />
                                    {note ? "Save Changes" : "Create Note"}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
