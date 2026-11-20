"use client";

import Link from "next/link";
import { PackagePlus, Boxes } from "lucide-react";

import { DashboardStats } from "@/components/admin/DashboardStats";
import { ProductTable } from "@/components/admin/ProductTable";
import { ProductsState } from "@/components/admin/ProductsState";

export default function AdminHome() {
  // const { products, loading, error, reload } = useProducts();

  // const recent = [...products]
  //   .sort(
  //     (a, b) =>
  //       +new Date(b.createdAt) - +new Date(a.createdAt)
  //   )
  //   .slice(0, 5);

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

      </div>

      {/* Dashboard Statistics */}
      <DashboardStats />

      {/* Recent Products */}
      <h2 className="text-lg font-semibold">
        Recently added
      </h2>

      {/* <ProductsState
        // loading={loading}
        // error={error}
        // empty={!products.length}
        // retry={reload}
      >
        <ProductTable
          // products={recent}
          // onChanged={reload}
        />
      </ProductsState> */}

    </div>
  );
}
