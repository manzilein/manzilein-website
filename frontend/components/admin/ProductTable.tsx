"use client";
import { useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteProductDialog } from "./DeleteProductDialog";
import type { Product } from "@/types/product";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

interface Props { products: Product[]; onChanged: () => void; showUpdated?: boolean }

export function ProductTable({ products, onChanged, showUpdated }: Props) {
  const [target, setTarget] = useState<Product | null>(null);
  return (
    <>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Image</TableHead><TableHead>Product</TableHead><TableHead>Duration</TableHead>
              <TableHead>{showUpdated ? "Last updated" : "Created"}</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.heroImage} alt="" className="size-14 rounded-md object-cover" /></TableCell>
                <TableCell><p className="font-medium">{p.title}</p><p className="text-sm text-muted-foreground">{p.subtitle}</p></TableCell>
                <TableCell>{p.durationDays} days</TableCell>
                <TableCell>{fmt(showUpdated ? p.updatedAt : p.createdAt)}</TableCell>
                <TableCell className="whitespace-nowrap text-right">
                  <Button variant="ghost" size="icon" asChild aria-label="View"><Link href={`/admin/products/${p.id}/edit`}><Eye className="size-4" /></Link></Button>
                  <Button variant="ghost" size="icon" asChild aria-label="Edit"><Link href={`/admin/products/${p.id}/edit`}><Pencil className="size-4" /></Link></Button>
                  <Button variant="ghost" size="icon" aria-label="Delete" className="text-destructive" onClick={() => setTarget(p)}><Trash2 className="size-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <DeleteProductDialog product={target} onClose={() => setTarget(null)} onDeleted={onChanged} />
    </>
  );
}
