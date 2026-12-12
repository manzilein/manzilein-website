"use client";
import { useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteProductDialog } from "./DeleteProductDialog";
import { useToggleQuickGetaway } from "@/hooks/useToggleQuickGetway";
import type { ProductListItem } from "@/types/product";

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const fmtPrice = (n: number) => `₹${n.toLocaleString("en-IN")}`;

interface Props {
  products: ProductListItem[];
  onChanged: () => void;
  showUpdated?: boolean;
}

export function ProductTable({ products, onChanged, showUpdated }: Props) {
  const [target, setTarget] = useState<ProductListItem | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const toggle = useToggleQuickGetaway();

  const handleToggle = (p: ProductListItem, checked: boolean) => {
    setErrorId(null);
    toggle.mutate(
      { id: p.id, isQuickGetaway: checked },
      { onError: () => setErrorId(p.id) }
    );
  };

  return (
    <>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Image</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Quick getaway</TableHead>
              <TableHead>{showUpdated ? "Last updated" : "Created"}</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => {
              // only this row's switch is disabled while its request is running
              const saving = toggle.isPending && toggle.variables?.id === p.id;
              const hasOffer = p.offerPrice != null && p.offerPrice < p.packagePrice;

              return (
                <TableRow key={p.id}>
                  <TableCell>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.heroImage} alt={p.title} className="size-14 rounded-md object-cover" /></TableCell>
                  <TableCell><p className="font-medium">{p.title}</p><p className="text-sm text-muted-foreground">{p.subtitle}</p></TableCell>
                  <TableCell>{p.durationDays} days</TableCell>
                  <TableCell>
                    {hasOffer ? (
                      <>
                        <span className="font-medium">{fmtPrice(p.offerPrice!)}</span>{" "}
                        <s className="text-xs text-muted-foreground">{fmtPrice(p.packagePrice)}</s>
                      </>
                    ) : (
                      fmtPrice(p.packagePrice)
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={p.isQuickGetaway}
                        disabled={saving}
                        onCheckedChange={(checked) => handleToggle(p, checked)}
                        aria-label={`Show ${p.title} in Quick getaways`}
                      />
                      {saving && <span className="text-xs text-muted-foreground">Saving…</span>}
                      {errorId === p.id && <span className="text-xs text-destructive">Failed</span>}
                    </div>
                  </TableCell>
                  <TableCell>{fmt(showUpdated ? p.updatedAt : p.createdAt)}</TableCell>
                  <TableCell className="whitespace-nowrap text-right">
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="inline-flex size-9 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground"
                      aria-label="View"
                    >
                      <Eye className="size-4" />
                    </Link>

                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="inline-flex size-9 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground"
                      aria-label="Edit"
                    >
                      <Pencil className="size-4" />
                    </Link>
                    <Button variant="ghost" size="icon" aria-label="Delete" className="text-destructive" onClick={() => setTarget(p)}><Trash2 className="size-4" /></Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <DeleteProductDialog product={target} onClose={() => setTarget(null)} onDeleted={onChanged} />
    </>
  );
}