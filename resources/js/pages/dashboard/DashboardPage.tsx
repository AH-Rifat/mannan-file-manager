import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { isAxiosError } from "axios";
import { CircleAlert, ImagePlus, Loader2, Video, X } from "lucide-react";
import DataPagination from "@/components/DataPagination";
import Navbar from "@/components/Navbar";
import StatusMessage from "@/components/StatusMessage";
import { Button } from "@/components/ui/button";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { formatFileSize } from "@/lib/format";
import { compressImage } from "@/lib/image";
import { filesApi } from "@/pages/dashboard/api";
import FileCard from "@/pages/dashboard/components/FileCard";
import SearchInput from "@/pages/dashboard/components/SearchInput";
import {
    MAX_VIDEO_BYTES,
    type FileType,
    type MediaFile,
    type PaginationMeta,
    type UploadItem,
} from "@/pages/dashboard/types";

export default function DashboardPage() {
    const imageInput = useRef<HTMLInputElement>(null);
    const videoInput = useRef<HTMLInputElement>(null);
    const nextId = useRef(0);
    const [files, setFiles] = useState<MediaFile[]>([]);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [queue, setQueue] = useState<UploadItem[]>([]);

    // Debounce: search 300ms after the user stops typing.
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput]);

    useEffect(() => {
        // Ignore the response of an outdated request.
        let cancelled = false;

        setLoading(true);
        setLoadError("");

        filesApi
            .list({ page, search })
            .then(({ data }) => {
                if (cancelled) {
                    return;
                }

                // The last file of this page was deleted.
                if (data.data.length === 0 && page > 1) {
                    setPage(page - 1);
                    return;
                }

                setFiles(data.data);
                setMeta(data.meta);
            })
            .catch((err) => {
                if (!cancelled) {
                    setLoadError(
                        getErrorMessage(err, "Could not load your files."),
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

            await filesApi.upload(body, (event) => {
                updateItem(id, {
                    progress: Math.round(
                        (event.loaded / (event.total ?? upload.size)) * 100,
                    ),
                });
            });

            removeItem(id);
            reload();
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

            // New files appear first on page 1, so show that view.
            setSearchInput("");
            setSearch("");
            setPage(1);

            for (const { id, file } of items) {
                await uploadOne(id, file, type);
            }
        };

    const deleteFile = async (file: MediaFile): Promise<void> => {
        await filesApi.remove(file.id);
        setFiles((current) => current.filter((item) => item.id !== file.id));
        reload();
    };

    const total = meta?.total ?? 0;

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
                            {total === 1 ? "1 file" : `${total} files`}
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
                    <SearchInput
                        value={searchInput}
                        onChange={setSearchInput}
                    />
                </div>

                <div className="mt-6">
                    {loadError && (
                        <StatusMessage type="error">{loadError}</StatusMessage>
                    )}

                    {loading && files.length === 0 && (
                        <div className="flex justify-center py-16">
                            <Loader2 className="size-6 animate-spin text-muted-foreground" />
                        </div>
                    )}

                    {!loading && !loadError && files.length === 0 && (
                        <p className="rounded-2xl border-2 border-dashed border-input px-6 py-16 text-center text-sm text-muted-foreground">
                            {search
                                ? "No files match your search."
                                : "No files yet. Upload an image or a video to get started."}
                        </p>
                    )}

                    {files.length > 0 && (
                        <ul
                            className={`grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 ${loading ? "opacity-60" : ""}`}
                        >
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

                    {meta && (
                        <DataPagination
                            meta={meta}
                            disabled={loading}
                            onPageChange={setPage}
                        />
                    )}
                </div>
            </main>
        </div>
    );
}
