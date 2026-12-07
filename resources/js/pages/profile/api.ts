import api from "@/lib/api";
import type { User } from "@/context/AuthContext";
import type { ProfileInput } from "./types";

export const profileApi = {
    update: (input: ProfileInput) => api.put<User>("/api/profile", input),
    uploadPhoto: (body: FormData) =>
        api.post<User>("/api/profile/photo", body),
    deletePhoto: () => api.delete<User>("/api/profile/photo"),
    deleteAccount: (password: string) =>
        api.delete("/api/profile", { data: { password } }),
};
