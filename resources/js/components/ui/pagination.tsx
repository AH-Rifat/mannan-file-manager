import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
    return (
        <nav
            aria-label="pagination"
            data-slot="pagination"
            className={cn("mx-auto flex w-full justify-center", className)}
            {...props}
        />
    );
}

function PaginationContent({
    className,
    ...props
}: React.ComponentProps<"ul">) {
    return (
        <ul
            data-slot="pagination-content"
            className={cn("flex items-center gap-1", className)}
            {...props}
        />
    );
}

function PaginationItem(props: React.ComponentProps<"li">) {
    return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = React.ComponentProps<typeof Button> & {
    isActive?: boolean;
};

// Renders a button instead of shadcn's <a>, because the page is kept in React state.
function PaginationLink({
    isActive,
    size = "icon-sm",
    ...props
}: PaginationLinkProps) {
    return (
        <Button
            type="button"
            aria-current={isActive ? "page" : undefined}
            variant={isActive ? "outline" : "ghost"}
            size={size}
            {...props}
        />
    );
}

function PaginationPrevious({ className, ...props }: PaginationLinkProps) {
    return (
        <PaginationLink
            aria-label="Go to previous page"
            size="sm"
            className={cn("gap-1", className)}
            {...props}
        >
            <ChevronLeft />
            <span className="hidden sm:inline">Previous</span>
        </PaginationLink>
    );
}

function PaginationNext({ className, ...props }: PaginationLinkProps) {
    return (
        <PaginationLink
            aria-label="Go to next page"
            size="sm"
            className={cn("gap-1", className)}
            {...props}
        >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight />
        </PaginationLink>
    );
}

function PaginationEllipsis({
    className,
    ...props
}: React.ComponentProps<"span">) {
    return (
        <span
            aria-hidden
            className={cn("flex size-9 items-center justify-center", className)}
            {...props}
        >
            <MoreHorizontal className="size-4" />
        </span>
    );
}

export {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
};
