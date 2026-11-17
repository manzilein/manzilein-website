"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

  const fieldInput =
    "h-auto border-0 bg-transparent p-0 text-center text-[13px] shadow-none placeholder:text-neutral-400 focus-visible:ring-0";

  return (
    <section className="relative h-[clamp(360px,42vw,520px)]">
      <Image
        src="https://picsum.photos/seed/ladakh-hero/1800/800"
        alt="Mountain town view with a monastery"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-black/45 via-transparent via-40% to-primary/55" />

      <form
        onSubmit={onSubmit}
        role="search"
        className="absolute bottom-[-46px] left-1/2 z-10 flex h-19 w-[min(700px,calc(100%-32px))] -translate-x-1/2 items-center rounded-full bg-[#f1f8ee] pl-5 pr-3 shadow-2xl sm:h-23 sm:pl-9 sm:pr-6"
      >
        <div className="flex flex-1 flex-col items-center gap-1">
          <Label htmlFor="where" className="text-sm font-semibold">Where ?</Label>
          <Input id="where" placeholder="Anywhere" value={where} onChange={(e: ChangeEvent<HTMLInputElement>) => setWhere(e.target.value)} className={fieldInput} />
        </div>

        <div className="h-14 w-0.5 rounded bg-primary" />

        <div className="flex flex-1 flex-col items-center gap-1">
          <Label htmlFor="when" className="text-sm font-semibold">When ?</Label>
          <Input
            id="when"
            type="month"
            value={when}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setWhen(e.target.value)}
            className={`${fieldInput} ${when ? "" : "text-neutral-400"}`}
          />
        </div>

        <Button type="submit" variant="ghost" size="icon" aria-label="Search trips" className="size-12 text-[#8fa28b] hover:bg-transparent hover:text-primary">
          <SearchIcon className="size-8" />
        </Button>
      </form>
    </section>
  );
}
