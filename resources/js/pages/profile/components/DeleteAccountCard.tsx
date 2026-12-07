import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { profileApi } from "@/pages/profile/api";
import FormField from "@/components/FormField";
import PasswordInput from "@/components/PasswordInput";
import { Button } from "@/components/ui/button";
import {
    Card,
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

export default function DeleteAccountCard() {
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
            await profileApi.deleteAccount(password);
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
