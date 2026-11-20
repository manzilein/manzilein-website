
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Bell, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import { AdminSidebar } from "./AdminSidebar";

const titles: Record<string, string> = {
  products: "Products",
  create: "Create product",
  edit: "Edit product",
  admin: "Dashboard",
};

export function AdminHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const parts = pathname
    .split("/")
    .filter(Boolean)
    .filter((s) => titles[s]);

  const title = titles[parts[parts.length - 1]] ?? "Dashboard";

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-8">

      <Sheet open={open} onOpenChange={setOpen}>

        <SheetTrigger
          className="inline-flex size-9 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-accent-foreground md:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </SheetTrigger>

        <SheetContent side="left" className="w-64 p-0">
          <SheetTitle className="sr-only">
            Navigation
          </SheetTitle>

          <AdminSidebar onNavigate={() => setOpen(false)} />
        </SheetContent>

      </Sheet>

      <div className="min-w-0 flex-1">

        <nav
          className="truncate text-xs text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <Link href="/admin" className="hover:underline">
            Admin
          </Link>

          {parts.slice(1).map((p) => ` / ${titles[p]}`)}
        </nav>

        <h1 className="truncate text-lg font-semibold">
          {title}
        </h1>

      </div>

      <Button variant="ghost" size="icon" aria-label="Notifications">
        <Bell className="size-5" />
      </Button>

      <Avatar>
        <AvatarFallback className="bg-accent text-primary">
          AD
        </AvatarFallback>
      </Avatar>

    </header>
  );
}
