"use client";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  loading: boolean;
  error?: string;
  empty: boolean;
  retry: () => void;
  children: React.ReactNode;
}

export function ProductsState({ loading, error, empty, retry, children }: Props) {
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
        <p className="mb-3 text-muted-foreground">No products yet.</p>
        <Button>
          <Link href="/admin/products/create">
            Create your first product
          </Link>
        </Button>
      </div>
    );

  return <>{children}</>;
}
