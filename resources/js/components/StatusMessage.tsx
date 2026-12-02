import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusMessageProps {
    type: "success" | "error";
    children: string;
}

export default function StatusMessage({ type, children }: StatusMessageProps) {
    const Icon = type === "success" ? CircleCheck : CircleAlert;

    return (
        <p
            role={type === "success" ? "status" : "alert"}
            className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
                type === "success"
                    ? "bg-primary/10 text-primary"
                    : "bg-destructive/10 text-destructive",
            )}
        >
            <Icon className="size-4 shrink-0" />
            {children}
        </p>
    );
}
