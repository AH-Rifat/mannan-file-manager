import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";

interface DataPaginationProps {
    meta: { current_page: number; last_page: number };
    disabled: boolean;
    onPageChange: (page: number) => void;
}

// First, last and the pages around the current one; null marks a gap.
function getPages(current: number, last: number): (number | null)[] {
    const pages: (number | null)[] = [];
    let previous = 0;

    for (let page = 1; page <= last; page++) {
        if (page !== 1 && page !== last && Math.abs(page - current) > 1) {
            continue;
        }

        if (page - previous > 1) {
            pages.push(null);
        }

        pages.push(page);
        previous = page;
    }

    return pages;
}

export default function DataPagination({
    meta,
    disabled,
    onPageChange,
}: DataPaginationProps) {
    const { current_page: current, last_page: last } = meta;

    if (last <= 1) {
        return null;
    }

    return (
        <Pagination className="mt-6">
            <PaginationContent>
                <PaginationItem>
                    <PaginationPrevious
                        disabled={disabled || current <= 1}
                        onClick={() => onPageChange(current - 1)}
                    />
                </PaginationItem>

                {getPages(current, last).map((page, index) => (
                    <PaginationItem key={page ?? `gap-${index}`}>
                        {page === null ? (
                            <PaginationEllipsis />
                        ) : (
                            <PaginationLink
                                isActive={page === current}
                                disabled={disabled}
                                onClick={() => onPageChange(page)}
                            >
                                {page}
                            </PaginationLink>
                        )}
                    </PaginationItem>
                ))}

                <PaginationItem>
                    <PaginationNext
                        disabled={disabled || current >= last}
                        onClick={() => onPageChange(current + 1)}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
