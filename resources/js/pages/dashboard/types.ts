export interface MediaFile {
    id: number;
    type: "image" | "video";
    name: string;
    url: string;
    mime_type: string;
    size: number;
    width: number | null;
    height: number | null;
    created_at: string;
}

export type FileType = MediaFile["type"];

export interface UploadItem {
    id: number;
    name: string;
    originalSize: number;
    finalSize: number | null;
    progress: number;
    status: "waiting" | "optimizing" | "uploading" | "error";
    error: string;
}

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
