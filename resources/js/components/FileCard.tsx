import { useState } from "react";
import { Download, Eye, Loader2, Play, Trash2 } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import { formatFileSize } from "@/lib/format";
import type { MediaFile } from "@/lib/media";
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

interface FileCardProps {
    file: MediaFile;
    onDelete: (file: MediaFile) => Promise<void>;
}

export default function FileCard({ file, onDelete }: FileCardProps) {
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
            await onDelete(file);
        } catch (err) {
            setError(
                getErrorMessage(err, `Could not delete this ${file.type}.`),
            );
            setDeleting(false);
        }
    };

    return (
        <Card className="gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg">
            <div className="relative flex aspect-video items-center justify-center bg-linear-to-br from-chart-2 to-chart-1 text-primary-foreground">
                {file.type === "video" ? (
                    <>
                        <video
                            src={`${file.url}#t=0.1`}
                            preload="metadata"
                            muted
                            playsInline
                            className="absolute inset-0 size-full object-cover"
                        />
                        <span className="relative flex size-12 items-center justify-center rounded-full bg-black/35">
                            <Play className="size-6 fill-current" />
                        </span>
                    </>
                ) : (
                    <img
                        src={file.url}
                        alt={file.name}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover"
                    />
                )}
            </div>
            <div className="space-y-3 p-3">
                <div>
                    <p className="truncate text-sm font-semibold">
                        {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="flex-1"
                    >
                        <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Eye />
                            View
                        </a>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="flex-1"
                    >
                        <a href={file.url} download={file.name}>
                            <Download />
                            Download
                        </a>
                    </Button>
                    <AlertDialog open={open} onOpenChange={handleOpenChange}>
                        <AlertDialogTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon-sm"
                                aria-label={`Delete ${file.name}`}
                                className="text-destructive hover:text-destructive"
                            >
                                <Trash2 />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Delete this {file.type}?
                                </AlertDialogTitle>
                                <AlertDialogDescription className="wrap-break-word">
                                    {file.name} will be permanently removed.
                                    This cannot be undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            {error && (
                                <StatusMessage type="error">
                                    {error}
                                </StatusMessage>
                            )}
                            <AlertDialogFooter>
                                <AlertDialogCancel disabled={deleting}>
                                    Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                    className="bg-destructive text-white hover:bg-destructive/90"
                                    disabled={deleting}
                                    onClick={(event) => {
                                        event.preventDefault();
                                        void confirmDelete();
                                    }}
                                >
                                    {deleting ? (
                                        <Loader2 className="animate-spin" />
                                    ) : (
                                        <Trash2 />
                                    )}
                                    Delete
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </Card>
    );
}
