import { useRef, useState, type ChangeEvent } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { useAuth, type User } from "@/context/AuthContext";
import api from "@/lib/api";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { getInitials } from "@/lib/format";
import PageLayout from "@/components/PageLayout";
import FormField from "@/components/FormField";
import PasswordInput from "@/components/PasswordInput";
import StatusMessage from "@/components/StatusMessage";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface Status {
    type: "success" | "error";
    message: string;
}

function PhotoCard({ user }: { user: User }) {
    const { setUser } = useAuth();
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);

    const upload = async (
        event: ChangeEvent<HTMLInputElement>,
    ): Promise<void> => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) {
            return;
        }

        if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
            setStatus({
                type: "error",
                message: "Please choose a JPG, PNG or WebP image.",
            });
            return;
        }

        if (file.size > MAX_PHOTO_SIZE) {
            setStatus({
                type: "error",
                message: "The image must be 2 MB or smaller.",
            });
            return;
        }

        const body = new FormData();
        body.append("image", file);

        setBusy(true);
        setStatus(null);

        try {
            const { data } = await api.post<User>("/api/profile/photo", body);
            setUser(data);
            setStatus({ type: "success", message: "Profile photo updated." });
        } catch (err) {
            setStatus({
                type: "error",
                message:
                    getFieldErrors(err).image ??
                    getErrorMessage(err, "Could not upload the photo."),
            });
        } finally {
            setBusy(false);
        }
    };

    const remove = async (): Promise<void> => {
        setBusy(true);
        setStatus(null);

        try {
            const { data } = await api.delete<User>("/api/profile/photo");
            setUser(data);
            setStatus({ type: "success", message: "Profile photo removed." });
        } catch (err) {
            setStatus({
                type: "error",
                message: getErrorMessage(err, "Could not remove the photo."),
            });
        } finally {
            setBusy(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Profile photo</CardTitle>
                <CardDescription>JPG, PNG or WebP, up to 2 MB.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                    <Avatar className="size-24 text-2xl shadow-md">
                        <AvatarImage
                            src={user.image_url ?? undefined}
                            alt={user.name}
                        />
                        <AvatarFallback className="text-2xl">
                            {getInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
                        <input
                            ref={inputRef}
                            type="file"
                            accept={ALLOWED_PHOTO_TYPES.join(",")}
                            className="hidden"
                            onChange={upload}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            disabled={busy}
                            onClick={() => inputRef.current?.click()}
                        >
                            {busy ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Camera />
                            )}
                            {user.image_url ? "Change photo" : "Upload photo"}
                        </Button>
                        {user.image_url && (
                            <Button
                                type="button"
                                variant="ghost"
                                disabled={busy}
                                onClick={remove}
                            >
                                <Trash2 />
                                Remove
                            </Button>
                        )}
                    </div>
                </div>

                {status && (
                    <StatusMessage type={status.type}>
                        {status.message}
                    </StatusMessage>
                )}
            </CardContent>
        </Card>
    );
}

function DetailsCard({ user }: { user: User }) {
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
            const { data } = await api.put<User>("/api/profile", {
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

function DeleteAccountCard() {
    const { setUser } = useAuth();
    const [open, setOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [processing, setProcessing] = useState(false);

    const handleOpenChange = (value: boolean): void => {
        setOpen(value);

        if (!value) {
            setPassword("");
            setError("");
        }
    };

    const submit = async (
        event: React.SubmitEvent<HTMLFormElement>,
    ): Promise<void> => {
        event.preventDefault();
        setProcessing(true);
        setError("");

        try {
            await api.delete("/api/profile", { data: { password } });
            setUser(null);
        } catch (err) {
            setError(
                getFieldErrors(err).password ??
                    getErrorMessage(err, "Could not delete your account."),
            );
            setProcessing(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-destructive">
                    Delete account
                </CardTitle>
                <CardDescription>
                    Permanently remove your account and profile photo. This
                    action cannot be undone.
                </CardDescription>
            </CardHeader>
            <CardFooter className="justify-end">
                <Button variant="destructive" onClick={() => setOpen(true)}>
                    <Trash2 />
                    Delete account
                </Button>
            </CardFooter>

            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogContent>
                    <form onSubmit={submit} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle>Delete your account?</DialogTitle>
                            <DialogDescription>
                                This cannot be undone. Enter your password to
                                confirm.
                            </DialogDescription>
                        </DialogHeader>

                        <FormField
                            id="delete-password"
                            label="Password"
                            error={error}
                        >
                            <PasswordInput
                                id="delete-password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    setError("");
                                }}
                                aria-invalid={!!error}
                            />
                        </FormField>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </DialogClose>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={!password || processing}
                            >
                                {processing && (
                                    <Loader2 className="animate-spin" />
                                )}
                                Delete account
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </Card>
    );
}

export default function Profile() {
    const { user } = useAuth();

    if (user === null) {
        return null;
    }

    return (
        <PageLayout
            title="My Profile"
            description="Manage your photo and personal information."
        >
            <PhotoCard user={user} />
            <DetailsCard user={user} />
            <DeleteAccountCard />
        </PageLayout>
    );
}
