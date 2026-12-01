"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CompassIcon, MapPinIcon, MenuIcon, TentIcon } from "lucide-react";
import UserMenu from "./UserMenu";
import Logo from "./Logo";
import { Button } from "../ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/app/lib/redux/hooks";

const NAV = [
  { href: "/departures", label: "Departures", icon: CompassIcon },
  { href: "/stays", label: "Stays", icon: TentIcon },
  { href: "/locations", label: "Locations", icon: MapPinIcon },
];

const HIDDEN_ROUTES = ["/admin", "/sign-in", "/sign-up", "/verify-otp", "/login"];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (HIDDEN_ROUTES.some((route) => pathname?.startsWith(route))) return null;

  const isActive = (href: string) => pathname === href;
  // Transparent over the home hero, solid everywhere else
  const solid = scrolled || pathname !== "/";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        solid ? "bg-[#10302a]/95 shadow-lg shadow-black/10 backdrop-blur-md" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 w-[min(1240px,100%-32px)] items-center justify-between sm:w-[min(1240px,100%-48px)]">
        <Link href="/" aria-label="Manzilein home">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white",
                isActive(href) && "bg-white/15 text-white"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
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
              size="sm"
              className="h-9 rounded-full bg-[#f5b82e] px-5 font-semibold text-[#10302a] hover:bg-[#ffc94d]"
            >
              Log in
            </Button>
          )}

          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/15 hover:text-white md:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <MenuIcon className="size-6" />
            </SheetTrigger>
            <SheetContent side="right" className="border-white/10 bg-[#10302a] text-white">
              <SheetHeader>
                <SheetTitle className="text-white">Menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                {NAV.map(({ href, label, icon: Icon }) => (
                  <SheetClose
                    key={href}
                    nativeButton={false}
                    render={
                      <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-3 font-medium hover:bg-white/10">
                        <Icon className="size-5 text-[#f5b82e]" aria-hidden="true" />
                        {label}
                      </Link>
                    }
                  />
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}