import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
}

export default function SearchInput({ value, onChange }: SearchInputProps) {
    return (
        <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                placeholder="Search files..."
                aria-label="Search files"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="px-10"
            />
            {value && (
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
                    onClick={() => onChange("")}
                    aria-label="Clear search"
                >
                    <X className="size-4" />
                </Button>
            )}
        </div>
    );
}
