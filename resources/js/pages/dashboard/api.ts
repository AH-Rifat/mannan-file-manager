import type { AxiosProgressEvent } from "axios";
import api from "@/lib/api";
import type { MediaFile, PaginatedFiles } from "./types";

export const filesApi = {
    list: (params: { page: number; search: string }) =>
        api.get<PaginatedFiles>("/api/files", { params }),
    upload: (
        body: FormData,
        onUploadProgress: (event: AxiosProgressEvent) => void,
    ) => api.post<MediaFile>("/api/files", body, { onUploadProgress }),
    remove: (id: number) => api.delete(`/api/files/${id}`),
};
