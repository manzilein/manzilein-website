"use client";

import Link from "next/link";
import { PackagePlus, Boxes, MapPin, MapPinned } from "lucide-react";

import { DashboardStats } from "@/components/admin/DashboardStats";
import { ProductTable } from "@/components/admin/ProductTable";
import { ProductsState } from "@/components/admin/ProductsState";
import { useProducts } from "@/hooks/useProducts";

export default function AdminHome() {
  const { products, loading, error, reload } = useProducts();

  // API already returns newest first (orderBy createdAt desc)
  const recent = products.slice(0, 5);

  return (
    <div className="space-y-6">

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">

        {/* Create Product */}
        <Link
          href="/admin/products/create"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <PackagePlus className="size-4" />
          Create product
        </Link>

        {/* Manage Products */}
        <Link
          href="/admin/products"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <Boxes className="size-4" />
          Manage products
        </Link>

        {/* Create Location */}
        <Link
          href="/admin/locations/create"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <MapPinned className="size-4" />
          Create location
        </Link>

        {/* Manage Locations */}
        <Link
          href="/admin/locations"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <MapPin className="size-4" />
          Manage locations
        </Link>
      </div>

      {/* Dashboard Statistics */}
      <DashboardStats products={products} loading={loading} />

      {/* Recent Products */}
      <h2 className="text-lg font-semibold">
        Recently added
      </h2>

      <ProductsState
        loading={loading}
        error={error}
        empty={!products.length}
        retry={reload}
      >
        <ProductTable products={recent} onChanged={reload} />
      </ProductsState>

    </div>
  );
}