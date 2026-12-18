"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CalendarIcon, MapPinIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import heroImage from "@/public/hero.png";

const QUICK = ["Ladakh", "Meghalaya", "Rajasthan", "Hampi", "Spiti"];

export default function Hero() {
  const router = useRouter();
  const [where, setWhere] = useState("");
  const [when, setWhen] = useState("");

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (where.trim()) params.set("where", where.trim());
    if (when) params.set("when", when);
    router.push(`/search?${params.toString()}`);
  };

  const field =
    "h-auto border-0 bg-transparent p-0 text-base font-medium shadow-none placeholder:text-neutral-400 focus-visible:ring-0";

  return (
    <section className="relative isolate">
      <div className="relative h-[clamp(560px,78vh,760px)]">
        <Image
          src={heroImage}
          alt="Mountain town view with a monastery"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10302a] via-[#10302a]/40 to-black/40" />

        <div className="absolute inset-0 mx-auto flex w-[min(1240px,100%-32px)] flex-col justify-center pb-24 pt-16 sm:w-[min(1240px,100%-48px)]">
          <h1 className="font-display max-w-3xl text-5xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Travel India the way locals do.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
            Small-group departures and verified homestays, planned end to end. Pick a place, pick a month, pack a bag.
          </p>

          {/* <div className="mt-7 flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <Link
                key={q}
                href={`/search?where=${encodeURIComponent(q)}`}
                className="rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white hover:text-[#10302a]"
              >
                {q}
              </Link>
            ))}
          </div> */}
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        role="search"
        className="absolute inset-x-0 bottom-0 z-10 mx-auto grid w-[min(960px,100%-32px)] translate-y-1/2 gap-3 rounded-3xl bg-white p-3 shadow-2xl shadow-black/20 sm:grid-cols-[1fr_1fr_auto] sm:items-center sm:rounded-full sm:p-2.5 sm:pl-4"
      >
        <div className="flex items-center gap-3 px-3 py-1">
          <MapPinIcon className="size-5 shrink-0 text-[#1f5a4a]" aria-hidden="true" />
          <div className="flex-1">
            <Label htmlFor="where" className="text-xs font-semibold text-neutral-500">Where to?</Label>
            <Input id="where" placeholder="Anywhere in India" value={where} onChange={(e: ChangeEvent<HTMLInputElement>) => setWhere(e.target.value)} className={field} />
          </div>
        </div>

        <div className="flex items-center gap-3 border-t px-3 py-1 sm:border-l sm:border-t-0">
          <CalendarIcon className="size-5 shrink-0 text-[#1f5a4a]" aria-hidden="true" />
          <div className="flex-1">
            <Label htmlFor="when" className="text-xs font-semibold text-neutral-500">When?</Label>
            <Input id="when" type="month" value={when} onChange={(e: ChangeEvent<HTMLInputElement>) => setWhen(e.target.value)} className={field} />
          </div>
        </div>

        <Button type="submit" size="lg" className="h-12 rounded-full bg-[#10302a] px-8 text-base font-semibold text-white hover:bg-[#1f5a4a] sm:h-14">
          <SearchIcon className="mr-2 size-5" aria-hidden="true" />
          Search trips
        </Button>
      </form>
    </section>
  );
}