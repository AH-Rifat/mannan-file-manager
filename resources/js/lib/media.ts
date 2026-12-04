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

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
