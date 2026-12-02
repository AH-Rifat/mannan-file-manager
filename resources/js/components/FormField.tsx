import { type ReactNode } from "react";
import { Label } from "@/components/ui/label";

interface FormFieldProps {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    optional?: boolean;
    children: ReactNode;
}

export default function FormField({
    id,
    label,
    error,
    hint,
    optional,
    children,
}: FormFieldProps) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>
                {label}
                {optional && (
                    <span className="font-normal text-muted-foreground">
                        (optional)
                    </span>
                )}
            </Label>
            {children}
            {error ? (
                <p id={`${id}-error`} className="text-sm text-destructive">
                    {error}
                </p>
            ) : (
                hint && <p className="text-xs text-muted-foreground">{hint}</p>
            )}
        </div>
    );
}
