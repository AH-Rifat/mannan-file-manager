import { isAxiosError } from 'axios';

interface ValidationPayload {
    message?: string;
    errors?: Record<string, string[]>;
}

export function getFieldErrors(error: unknown): Record<string, string> {
    if (!isAxiosError<ValidationPayload>(error)) {
        return {};
    }

    const errors = error.response?.data?.errors ?? {};

    return Object.fromEntries(
        Object.entries(errors).map(([field, messages]) => [field, messages[0]]),
    );
}

export function getErrorMessage(error: unknown, fallback: string): string {
    if (isAxiosError<ValidationPayload>(error)) {
        return error.response?.data?.message ?? fallback;
    }

    return fallback;
}
