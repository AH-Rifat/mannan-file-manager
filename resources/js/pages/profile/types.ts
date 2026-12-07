export interface Status {
    type: "success" | "error";
    message: string;
}

export interface ProfileInput {
    name: string;
    phone: string;
    email: string | null;
}
