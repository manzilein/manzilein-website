"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Mountain, PackagePlus, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products/create", label: "Create product", icon: PackagePlus },
  { href: "/admin/products", label: "Manage products", icon: Boxes },
];

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const active = (h: string) => (h === "/admin" ? path === h : h === "/admin/products" ? path === h || /\/edit$/.test(path) : path.startsWith(h));
  return (
    <div className="flex h-full flex-col bg-card p-4">
      <Link href="/admin" className="mb-8 flex items-center gap-2 px-2 text-lg font-semibold text-primary">
        <Mountain className="size-6" /> PahadiManzil
      </Link>
      <nav className="flex-1 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onClick={onNavigate}
            className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors", active(href) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
            <Icon className="size-4" />{label}
          </Link>
        ))}
        <p className="px-3 pt-4 text-xs text-muted-foreground">Edit and delete are available on each row in Manage products.</p>
      </nav>
      <button className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
        <LogOut className="size-4" /> Log out
      </button>
    </div>
  );
}
