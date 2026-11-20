"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";

import Logo from "./Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { footerColumns } from "@/data/data";

const HIDDEN_ROUTES = ["/admin", "/sign-in", "/sign-up", "/verify-otp", "/login"];

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com", d: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm6-1.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" },
  { label: "YouTube", href: "https://youtube.com", d: "M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.4-1.2.4-3.8.4-3.8s0-2.6-.4-3.8ZM10 15V9l5.2 3Z" },
  { label: "Facebook", href: "https://facebook.com", d: "M14 8V6.5c0-.8.2-1.2 1.4-1.2H17V2h-2.7C11.2 2 10 3.8 10 6.2V8H7.5v3.2H10V22h4V11.2h2.7L17 8Z" },
  { label: "X", href: "https://x.com", d: "M17.8 3h3L14.2 10.6 22 21h-6.1l-4.8-6.3L5.6 21h-3l7-8.1L2.2 3h6.2l4.3 5.7Zm-1 16.2h1.7L7.5 4.7H5.7Z" },
];

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const shouldHide = HIDDEN_ROUTES.some((route) => pathname?.startsWith(route));
  if (shouldHide) {
    return null;
  }

  const subscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setStatus("error");
    setStatus("loading");
    try {
      // Hook this up to your Express endpoint, e.g. POST /api/newsletter
      await new Promise((r) => setTimeout(r, 600));
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <footer className="bg-neutral-900 text-neutral-300">
      <div className="mx-auto grid w-[min(1240px,100%-32px)] grid-cols-2 gap-9 pb-12 pt-16 sm:w-[min(1240px,100%-48px)] lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr]">
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" aria-label="Manzilein home">
            <Logo className="items-start" textClassName="text-lg" />
          </Link>
          <p className="mb-4 mt-3.5 max-w-72 text-sm leading-relaxed">
            Curated group departures and verified homestays for travellers who want to go beyond the
            usual itinerary.
          </p>
          <div className="flex gap-2.5">
            {SOCIALS.map((s) => (
              <Button
                key={s.label}
                variant="ghost"
                size="icon"
                nativeButton={false}
                className="size-9 rounded-full bg-neutral-800 text-white hover:bg-primary hover:text-white"
                render={
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d={s.d} />
                    </svg>
                  </a>
                }
              />
            ))}
          </div>
        </div>

        {footerColumns.map((col) => (
          <nav key={col.heading} aria-label={col.heading}>
            <h4 className="mb-4 text-[15px] font-semibold text-white">{col.heading}</h4>
            <ul className="space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-neutral-400 transition-colors hover:text-secondary">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="col-span-2 lg:col-span-1">
          <h4 className="mb-4 text-[15px] font-semibold text-white">Get trip ideas</h4>
          <p className="mb-3.5 text-[13px] leading-normal">Fresh departures and homestay finds, once a fortnight.</p>
          <form onSubmit={subscribe} noValidate className="flex gap-2">
            <Input
              type="email"
              placeholder="you@email.com"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                setEmail(e.target.value);
                setStatus("idle");
              }}
              aria-label="Email address"
              className="h-10 border-neutral-700 bg-neutral-800 text-white focus-visible:border-secondary focus-visible:ring-secondary/30"
            />
            <Button type="submit" variant="secondary" disabled={status === "loading"} className="h-10 px-5 font-extrabold">
              {status === "loading" ? "..." : "Join"}
            </Button>
          </form>
          {status === "done" && <small className="mt-2 block text-green-400">Thanks! You&apos;re on the list.</small>}
          {status === "error" && <small className="mt-2 block text-red-400">Please enter a valid email.</small>}
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <div className="mx-auto flex w-[min(1240px,100%-32px)] flex-wrap justify-between gap-3 py-4.5 text-[13px] text-neutral-500 sm:w-[min(1240px,100%-48px)]">
          <span>© {year ?? "2026"} Manzilein. All rights reserved.</span>
          <span>Made for wanderers in India 🇮🇳</span>
        </div>
      </div>
    </footer>
  );
}
