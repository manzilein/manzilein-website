"use client";

import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteProduct } from "@/hooks/useDeleteProduct";
import { toast } from "sonner";

// Only the fields the dialog needs, so it works with both Product and ProductListItem
interface Props {
  product: { id: string; title: string; heroImage: string } | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteProductDialog({ product, onClose, onDeleted }: Props) {
  const del = useDeleteProduct();

  const close = () => {
    del.reset(); // clear any previous error
    onClose();
  };

  const handleDelete = (e: React.MouseEvent) => {
    // Radix closes the dialog on action click; keep it open until the request finishes
    e.preventDefault();
    if (!product || del.isPending) return;

    del.mutate(product.id, {
      onSuccess: () => {
        toast.success(`"${product.title}" deleted successfully.`);
        onDeleted();
        close();
      },
      onError: (err) => {
        toast.error(err.message);
      },
    });
  };

  return (
    <AlertDialog
      open={!!product}
      onOpenChange={(open) => {
        if (!open && !del.isPending) close();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this product?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the product and its images. This action
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {product && (
          <div className="flex items-center gap-3 rounded-lg border p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.heroImage}
              alt={product.title}
              className="size-14 rounded-md object-cover"
            />
            <p className="font-medium">{product.title}</p>
          </div>
        )}

        {del.isError && (
          <p className="text-sm text-destructive">{del.error.message}</p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={del.isPending}>Cancel</AlertDialogCancel>

          <AlertDialogAction
            className="bg-destructive text-white hover:bg-destructive/90"
            disabled={del.isPending}
            onClick={handleDelete}
          >
            {del.isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Deleting…
              </>
            ) : (
              "Delete product"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}