"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon } from "lucide-react";
import UserMenu from "./UserMenu";
import Logo from "./Logo";
import { Button } from "../ui/button";
// import { useAppSelector } from "@/app/lib/redux/hooks";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/app/lib/redux/hooks";
// import { useDispatch } from "react-redux";
// import { checkAuth } from "@/app/lib/redux/features/auth/authSlice";

const NAV = [
  { href: "/departures", label: "ALL", sub: "DEPARTURES", icon: "🎈" },
  { href: "/stays", label: "ALL", sub: "STAYS", icon: "⛺" },
  { href: "/locations", label: "ALL", sub: "LOCATIONS", icon: "🌍" },
];

// AUTH_ROUTES was unused, so I commented it out. Uncomment if you need it.

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  const { user, isAuthenticated, loading, error } =
    useAppSelector((state) => state.auth);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Routes where public Header should be hidden (admin panel, auth pages)
  const HIDDEN_ROUTES = [
    "/admin",
    "/sign-in",
    "/sign-up",
    "/verify-otp",
    "/login",
  ];

  if (HIDDEN_ROUTES.some((route) => pathname?.startsWith(route))) {
    return null;
  }

  // Restore this function
  const isActive = (href: string) => pathname === href;


  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-4 transition-all md:px-10 lg:px-14",
        scrolled && "bg-rust-deep/95 py-2 shadow-md backdrop-blur"
      )}
    >
      <Link href="/" aria-label="Manzilein home">
        <Logo />
      </Link>

      <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 gap-5 md:flex">
        {NAV.map((n) => (
          <Link
            key={n.sub}
            href={n.href}
            className={cn(
              "flex items-center gap-2 rounded-xl border-2 border-transparent px-3.5 py-1.5 text-[13px] font-bold leading-tight text-white transition-colors hover:bg-white/15",
              isActive(n.href) && "border-secondary bg-primary/90"
            )}
          >
            <span className="text-3xl" aria-hidden="true">{n.icon}</span>
            <span>
              <small className="block text-[11px] opacity-85">{n.label}</small>
              {n.sub}
            </span>
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <UserMenu />
        ) : (
          <Button
            render={<Link href="/sign-in" />}
            nativeButton={false}
            variant="default"
            size="sm"
            className="border-2 border-secondary bg-rust-deep px-5 font-bold hover:bg-primary"
          >
            Log In
          </Button>
        )}

        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="text-white hover:bg-white/15 hover:text-white md:hidden" aria-label="Open menu" />}>
            <MenuIcon className="size-6" />
          </SheetTrigger>
          <SheetContent side="right" className="bg-rust-deep text-white">
            <SheetHeader>
              <SheetTitle className="text-white">Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-2 px-4">
              {NAV.map((n) => (
                <SheetClose
                  key={n.sub}
                  nativeButton={false}
                  render={
                    <Link
                      href={n.href}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 font-bold hover:bg-white/15"
                    >
                      <span className="text-3xl" aria-hidden="true">{n.icon}</span>
                      <span>{n.label} {n.sub}</span>
                    </Link>
                  }
                />
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}