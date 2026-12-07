import { useState, type ChangeEvent } from "react";
import { Loader2 } from "lucide-react";
import { useAuth, type User } from "@/context/AuthContext";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { profileApi } from "@/pages/profile/api";
import type { Status } from "@/pages/profile/types";
import FormField from "@/components/FormField";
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
import { Input } from "@/components/ui/input";

export default function DetailsCard({ user }: { user: User }) {
    const { setUser } = useAuth();
    const initial = {
        name: user.name,
        phone: user.phone,
        email: user.email ?? "",
    };
    const [form, setForm] = useState(initial);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<Status | null>(null);
    const [processing, setProcessing] = useState(false);

    const isDirty =
        form.name !== initial.name ||
        form.phone !== initial.phone ||
        form.email !== initial.email;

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
            const { data } = await profileApi.update({
                name: form.name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim() || null,
            });
            setUser(data);
            setForm({
                name: data.name,
                phone: data.phone,
                email: data.email ?? "",
            });
            setStatus({
                type: "success",
                message: "Your profile has been saved.",
            });
        } catch (err) {
            const fieldErrors = getFieldErrors(err);
            setErrors(fieldErrors);

            if (Object.keys(fieldErrors).length === 0) {
                setStatus({
                    type: "error",
                    message: getErrorMessage(
                        err,
                        "Could not save your profile.",
                    ),
                });
            }
        } finally {
            setProcessing(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Personal information</CardTitle>
                <CardDescription>
                    Your phone number is used to sign in.
                </CardDescription>
            </CardHeader>
            <form onSubmit={submit} noValidate>
                <CardContent className="space-y-5">
                    <FormField id="name" label="Full name" error={errors.name}>
                        <Input
                            id="name"
                            autoComplete="name"
                            required
                            value={form.name}
                            onChange={change("name")}
                            aria-invalid={!!errors.name}
                        />
                    </FormField>
                    <FormField
                        id="phone"
                        label="Phone number"
                        error={errors.phone}
                    >
                        <Input
                            id="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            required
                            value={form.phone}
                            onChange={change("phone")}
                            aria-invalid={!!errors.phone}
                        />
                    </FormField>
                    <FormField
                        id="email"
                        label="Email"
                        optional
                        error={errors.email}
                        hint="Used for password recovery."
                    >
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={change("email")}
                            aria-invalid={!!errors.email}
                        />
                    </FormField>

                    {status && (
                        <StatusMessage type={status.type}>
                            {status.message}
                        </StatusMessage>
                    )}
                </CardContent>
                <CardFooter className="mt-6 justify-end gap-3">
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={!isDirty || processing}
                        onClick={() => {
                            setForm(initial);
                            setErrors({});
                            setStatus(null);
                        }}
                    >
                        Reset
                    </Button>
                    <Button type="submit" disabled={!isDirty || processing}>
                        {processing && <Loader2 className="animate-spin" />}
                        Save changes
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
