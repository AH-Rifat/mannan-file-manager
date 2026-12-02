import { type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";

interface PageLayoutProps {
    title: string;
    description: string;
    children: ReactNode;
}

export default function PageLayout({
    title,
    description,
    children,
}: PageLayoutProps) {
    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
                <Link
                    to="/dashboard"
                    className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
                >
                    <ArrowLeft className="size-4" />
                    Back to dashboard
                </Link>

                <div className="mb-6 space-y-1">
                    <h1 className="text-2xl font-semibold">{title}</h1>
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>

                <div className="space-y-6">{children}</div>
            </main>
        </div>
    );
}
