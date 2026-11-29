import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap outline-none transition-[box-shadow,background-color,color] focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        variants: {
            variant: {
                default:
                    'bg-primary text-primary-foreground shadow-sm hover:bg-primary/95 hover:shadow-md active:shadow-pressed',
                destructive:
                    'bg-destructive text-white shadow-sm hover:shadow-md focus-visible:ring-destructive/30 active:shadow-pressed',
                outline: 'border bg-card text-foreground shadow-sm hover:shadow-md active:shadow-inset',
                secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:shadow-md active:shadow-inset',
                ghost: 'hover:bg-accent hover:text-accent-foreground',
                link: 'rounded-md text-primary underline-offset-4 hover:underline',
            },
            size: {
                default: 'h-10 px-6 has-[>svg]:px-4',
                sm: 'h-9 gap-1.5 px-4 has-[>svg]:px-3',
                lg: 'h-12 px-8 has-[>svg]:px-6',
                icon: 'size-10',
                'icon-sm': 'size-9',
                'icon-lg': 'size-12',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    },
);

function Button({
    className,
    variant = 'default',
    size = 'default',
    asChild = false,
    ...props
}: React.ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
    }) {
    const Comp = asChild ? Slot.Root : 'button';

    return (
        <Comp
            data-slot="button"
            data-variant={variant}
            data-size={size}
            className={cn(buttonVariants({ variant, size, className }))}
            {...props}
        />
    );
}

export { Button, buttonVariants };
