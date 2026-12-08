import type { AxiosProgressEvent } from "axios";
import api from "@/lib/api";
import type { MediaFile } from "./types";

export const filesApi = {
    list: () => api.get<MediaFile[]>("/api/files"),
    upload: (
        body: FormData,
        onUploadProgress: (event: AxiosProgressEvent) => void,
    ) => api.post<MediaFile>("/api/files", body, { onUploadProgress }),
    remove: (id: number) => api.delete(`/api/files/${id}`),
};
