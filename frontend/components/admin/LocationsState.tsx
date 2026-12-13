"use client";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
    loading: boolean;
    error?: string;
    empty: boolean;
    retry: () => void;
    emptyText: string;
    createHref?: string;
    createLabel?: string;
    children: React.ReactNode;
}

// Same look as ProductsState, with configurable empty text.
export function LocationsState({
    loading,
    error,
    empty,
    retry,
    emptyText,
    createHref,
    createLabel,
    children,
}: Props) {
    if (loading)
        return (
            <div className="grid place-items-center py-20">
                <Loader2 className="size-6 animate-spin text-primary" />
            </div>
        );

    if (error)
        return (
            <div className="rounded-xl border p-8 text-center">
                <p className="mb-3 text-destructive">{error}</p>
                <Button variant="outline" onClick={retry}>
                    Try again
                </Button>
            </div>
        );

    if (empty)
        return (
            <div className="rounded-xl border p-10 text-center">
                <p className="mb-3 text-muted-foreground">{emptyText}</p>
                {createHref && (
                    <Link
                        href={createHref}
                        className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                    >
                        {createLabel}
                    </Link>
                )}
            </div>
        );

    return <>{children}</>;
}