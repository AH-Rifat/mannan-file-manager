import { useRef, useState, type ChangeEvent } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { useAuth, type User } from "@/context/AuthContext";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { getInitials } from "@/lib/format";
import { profileApi } from "@/pages/profile/api";
import type { Status } from "@/pages/profile/types";
import StatusMessage from "@/components/StatusMessage";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function PhotoCard({ user }: { user: User }) {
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
            const { data } = await profileApi.uploadPhoto(body);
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
            const { data } = await profileApi.deletePhoto();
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
