import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                "w-full min-w-0 rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground shadow-inset outline-none transition-[box-shadow,border-color] selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
                "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40",
                "aria-invalid:border-destructive aria-invalid:ring-destructive/30",
                className,
            )}
            {...props}
        />
    );
}

export { Textarea };
