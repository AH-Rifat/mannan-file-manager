import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { isAxiosError } from "axios";
import { CircleAlert, ImagePlus, Loader2, Video, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import FileCard from "@/components/FileCard";
import StatusMessage from "@/components/StatusMessage";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { formatFileSize } from "@/lib/format";
import { compressImage } from "@/lib/image";
import { MAX_VIDEO_BYTES, type MediaFile } from "@/lib/media";

type FileType = MediaFile["type"];

interface UploadItem {
    id: number;
    name: string;
    originalSize: number;
    finalSize: number | null;
    progress: number;
    status: "waiting" | "optimizing" | "uploading" | "error";
    error: string;
}

export default function Dashboard() {
    const imageInput = useRef<HTMLInputElement>(null);
    const videoInput = useRef<HTMLInputElement>(null);
    const nextId = useRef(0);
    const [files, setFiles] = useState<MediaFile[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [queue, setQueue] = useState<UploadItem[]>([]);

    useEffect(() => {
        api.get<MediaFile[]>("/api/files")
            .then(({ data }) => setFiles(data))
            .catch((err) =>
                setLoadError(
                    getErrorMessage(err, "Could not load your files."),
                ),
            )
            .finally(() => setLoading(false));
    }, []);

    const updateItem = (id: number, patch: Partial<UploadItem>): void => {
        setQueue((items) =>
            items.map((item) =>
                item.id === id ? { ...item, ...patch } : item,
            ),
        );
    };

    const removeItem = (id: number): void => {
        setQueue((items) => items.filter((item) => item.id !== id));
    };

    const uploadOne = async (
        id: number,
        file: File,
        type: FileType,
    ): Promise<void> => {
        try {
            if (!file.type.startsWith(`${type}/`)) {
                throw new Error(`Only ${type} files can be uploaded here.`);
            }

            let upload = file;

            if (type === "image") {
                updateItem(id, { status: "optimizing" });
                upload = await compressImage(file);
            } else if (file.size > MAX_VIDEO_BYTES) {
                throw new Error(
                    `This video is too large. The maximum size is ${formatFileSize(MAX_VIDEO_BYTES)}.`,
                );
            }

            const body = new FormData();
            body.append("type", type);
            body.append("file", upload);

            updateItem(id, {
                status: "uploading",
                finalSize: upload.size,
                progress: 0,
            });

            const { data } = await api.post<MediaFile>("/api/files", body, {
                onUploadProgress: (event) => {
                    updateItem(id, {
                        progress: Math.round(
                            (event.loaded / (event.total ?? upload.size)) * 100,
                        ),
                    });
                },
            });

            setFiles((current) => [data, ...current]);
            removeItem(id);
        } catch (err) {
            updateItem(id, {
                status: "error",
                error:
                    getFieldErrors(err).file ??
                    (err instanceof Error && !isAxiosError(err)
                        ? err.message
                        : getErrorMessage(
                              err,
                              `Could not upload this ${type}.`,
                          )),
            });
        }
    };

    const handleFiles =
        (type: FileType) =>
        async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
            const selected = Array.from(event.target.files ?? []);
            event.target.value = "";

            if (selected.length === 0) {
                return;
            }

            const items = selected.map((file) => ({
                id: nextId.current++,
                file,
            }));

            setQueue((current) => [
                ...current,
                ...items.map(({ id, file }) => ({
                    id,
                    name: file.name,
                    originalSize: file.size,
                    finalSize: null,
                    progress: 0,
                    status: "waiting" as const,
                    error: "",
                })),
            ]);

            for (const { id, file } of items) {
                await uploadOne(id, file, type);
            }
        };

    const deleteFile = async (file: MediaFile): Promise<void> => {
        await api.delete(`/api/files/${file.id}`);
        setFiles((current) => current.filter((item) => item.id !== file.id));
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                <input
                    ref={imageInput}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleFiles("image")}
                />
                <input
                    ref={videoInput}
                    type="file"
                    accept="video/*"
                    multiple
                    className="hidden"
                    onChange={handleFiles("video")}
                />

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">My files</h1>
                        <p className="text-sm text-muted-foreground">
                            {files.length === 1
                                ? "1 file"
                                : `${files.length} files`}
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Button onClick={() => imageInput.current?.click()}>
                            <ImagePlus />
                            Upload Image
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => videoInput.current?.click()}
                        >
                            <Video />
                            Upload Video
                        </Button>
                    </div>
                </div>

                {queue.length > 0 && (
                    <ul className="mt-6 space-y-3">
                        {queue.map((item) => (
                            <li
                                key={item.id}
                                className="rounded-xl border bg-card p-3 shadow-sm"
                            >
                                <div className="flex items-center gap-3">
                                    {item.status === "error" ? (
                                        <CircleAlert className="size-5 shrink-0 text-destructive" />
                                    ) : (
                                        <Loader2 className="size-5 shrink-0 animate-spin text-primary" />
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">
                                            {item.name}
                                        </p>
                                        <p
                                            className={
                                                item.status === "error"
                                                    ? "text-xs text-destructive"
                                                    : "text-xs text-muted-foreground"
                                            }
                                        >
                                            {item.status === "waiting" &&
                                                "Waiting…"}
                                            {item.status === "optimizing" &&
                                                `Optimizing ${formatFileSize(item.originalSize)}…`}
                                            {item.status === "uploading" &&
                                                item.finalSize !== null &&
                                                `${
                                                    item.finalSize !==
                                                    item.originalSize
                                                        ? `${formatFileSize(item.originalSize)} → ${formatFileSize(item.finalSize)}`
                                                        : formatFileSize(
                                                              item.finalSize,
                                                          )
                                                } · ${item.progress}%`}
                                            {item.status === "error" &&
                                                item.error}
                                        </p>
                                    </div>
                                    {item.status === "error" && (
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            aria-label="Dismiss"
                                            onClick={() => removeItem(item.id)}
                                        >
                                            <X />
                                        </Button>
                                    )}
                                </div>
                                {item.status === "uploading" && (
                                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-primary transition-[width]"
                                            style={{
                                                width: `${item.progress}%`,
                                            }}
                                        />
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}

                <div className="mt-6">
                    {loadError && (
                        <StatusMessage type="error">{loadError}</StatusMessage>
                    )}

                    {loading && (
                        <div className="flex justify-center py-16">
                            <Loader2 className="size-6 animate-spin text-muted-foreground" />
                        </div>
                    )}

                    {!loading && !loadError && files.length === 0 && (
                        <p className="rounded-2xl border-2 border-dashed border-input px-6 py-16 text-center text-sm text-muted-foreground">
                            No files yet. Upload an image or a video to get
                            started.
                        </p>
                    )}

                    {files.length > 0 && (
                        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5">
                            {files.map((file) => (
                                <li key={file.id}>
                                    <FileCard
                                        file={file}
                                        onDelete={deleteFile}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </main>
        </div>
    );
}
