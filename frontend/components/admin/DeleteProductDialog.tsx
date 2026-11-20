
"use client";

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

import type { Product } from "@/types/product";

interface Props {
  product: Product | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteProductDialog({
  product,
  onClose,
  onDeleted,
}: Props) {
  const handleDelete = () => {
    if (!product) return;

    onDeleted();
    onClose();
  };

  return (
    <AlertDialog
      open={!!product}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete this product?
          </AlertDialogTitle>

          <AlertDialogDescription>
            This permanently removes the product and its images.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {product && (
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <img
              src={product.heroImage}
              alt={product.title}
              className="size-14 rounded-md object-cover"
            />

            <p className="font-medium">
              {product.title}
            </p>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={handleDelete}
          >
            Delete product
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
