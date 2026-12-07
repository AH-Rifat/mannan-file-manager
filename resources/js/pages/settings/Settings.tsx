import { useState, type ChangeEvent } from "react";
import { Check, Loader2 } from "lucide-react";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { cn } from "@/lib/utils";
import PageLayout from "@/components/PageLayout";
import FormField from "@/components/FormField";
import PasswordInput from "@/components/PasswordInput";
import StatusMessage from "@/components/StatusMessage";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { settingsApi } from "./api";

const emptyForm = {
    current_password: "",
    password: "",
    password_confirmation: "",
};

export default function Settings() {
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);
    const [processing, setProcessing] = useState(false);

    const isLongEnough = form.password.length >= 8;
    const isConfirmed =
        form.password_confirmation !== "" &&
        form.password === form.password_confirmation;
    const canSubmit =
        form.current_password !== "" &&
        isLongEnough &&
        isConfirmed &&
        !processing;

    const change =
        (field: keyof typeof form) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            setForm({ ...form, [field]: event.target.value });
            setErrors({ ...errors, [field]: "" });
            setStatus(null);
        };

    const submit = async (
        event: React.SubmitEvent<HTMLFormElement>,
    ): Promise<void> => {
        event.preventDefault();
        setProcessing(true);
        setErrors({});
        setStatus(null);

        try {
            await settingsApi.updatePassword(form);
            setForm(emptyForm);
            setStatus({
                type: "success",
                message: "Your password has been changed.",
            });
        } catch (err) {
            const fieldErrors = getFieldErrors(err);
            setErrors(fieldErrors);

            if (Object.keys(fieldErrors).length === 0) {
                setStatus({
                    type: "error",
                    message: getErrorMessage(
                        err,
                        "Could not change your password.",
                    ),
                });
            }
        } finally {
            setProcessing(false);
        }
    };

    return (
        <PageLayout
            title="Settings"
            description="Manage your account security."
        >
            <Card>
                <CardHeader>
                    <CardTitle>Change password</CardTitle>
                    <CardDescription>
                        Use a strong password you don't use anywhere else.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={submit} noValidate>
                    <CardContent className="space-y-5">
                        <FormField
                            id="current_password"
                            label="Current password"
                            error={errors.current_password}
                        >
                            <PasswordInput
                                id="current_password"
                                autoComplete="current-password"
                                required
                                value={form.current_password}
                                onChange={change("current_password")}
                                aria-invalid={!!errors.current_password}
                            />
                        </FormField>
                        <FormField
                            id="password"
                            label="New password"
                            error={errors.password}
                        >
                            <PasswordInput
                                id="password"
                                autoComplete="new-password"
                                required
                                value={form.password}
                                onChange={change("password")}
                                aria-invalid={!!errors.password}
                            />
                            <p
                                className={cn(
                                    "flex items-center gap-1.5 text-xs",
                                    isLongEnough
                                        ? "text-primary"
                                        : "text-muted-foreground",
                                )}
                            >
                                <Check
                                    className={cn(
                                        "size-3.5",
                                        !isLongEnough && "opacity-30",
                                    )}
                                />
                                At least 8 characters
                            </p>
                        </FormField>
                        <FormField
                            id="password_confirmation"
                            label="Confirm new password"
                            error={
                                errors.password_confirmation ||
                                (form.password_confirmation.length >=
                                    form.password.length &&
                                form.password_confirmation !== "" &&
                                !isConfirmed
                                    ? "Passwords do not match."
                                    : undefined)
                            }
                        >
                            <PasswordInput
                                id="password_confirmation"
                                autoComplete="new-password"
                                required
                                value={form.password_confirmation}
                                onChange={change("password_confirmation")}
                                aria-invalid={!!errors.password_confirmation}
                            />
                        </FormField>

                        {status && (
                            <StatusMessage type={status.type}>
                                {status.message}
                            </StatusMessage>
                        )}
                    </CardContent>
                    <CardFooter className="mt-6 justify-end">
                        <Button type="submit" disabled={!canSubmit}>
                            {processing && <Loader2 className="animate-spin" />}
                            Update password
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </PageLayout>
    );
}
