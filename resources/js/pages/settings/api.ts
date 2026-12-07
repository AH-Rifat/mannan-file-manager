import api from "@/lib/api";

export const settingsApi = {
    updatePassword: (input: {
        current_password: string;
        password: string;
        password_confirmation: string;
    }) => api.put("/api/password", input),
};
