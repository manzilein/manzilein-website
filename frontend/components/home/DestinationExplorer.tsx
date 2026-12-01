"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { ClockIcon, SearchIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn, inr } from "@/lib/utils";
import { domesticDestinations, internationalDestinations, destinationMap, getPlansFor } from "@/data/data";

export default function DestinationExplorer() {
  const [international, setInternational] = useState(false);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState("rajasthan");
  const [showAll, setShowAll] = useState(false);

  const list = international ? internationalDestinations : domesticDestinations;
  const filtered = useMemo(
    () => list.filter((d) => d.name.toLowerCase().includes(query.trim().toLowerCase())),
    [list, query]
  );

  const active = list.find((d) => d.id === activeId) || list[0];
  const plans = useMemo(() => getPlansFor(active.id, active.name), [active]);
  const visible = showAll ? plans : plans.slice(0, 3);
  const hiddenCount = plans.length - 3;

  const bbox = destinationMap[active.id] || "68,6,98,36";
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik`;

  const toggle = (checked: boolean) => {
    setInternational(checked);
    setActiveId((checked ? internationalDestinations : domesticDestinations)[0].id);
    setShowAll(false);
    setQuery("");
  };

  return (
    <section id="explore" className="bg-white py-20">
      <div className="mx-auto w-[min(1240px,100%-32px)] sm:w-[min(1240px,100%-48px)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#10302a] sm:text-4xl">
              Explore by destination
            </h2>
            <p className="mt-2 text-neutral-600">Choose a place to see its departures on the map.</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="relative w-64">
              <Input
                type="search"
                placeholder="Search destinations"
                value={query}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                aria-label="Search destinations"
                className="h-10 rounded-full border-neutral-200 bg-neutral-50 pr-10"
              />
              <SearchIcon className="absolute right-3.5 top-3 size-4 text-neutral-400" aria-hidden="true" />
            </div>

            <div className="flex items-center gap-3 rounded-full border border-neutral-200 bg-neutral-50 py-1.5 pl-4 pr-2">
              <Label htmlFor="intl" className="text-sm font-medium">
                {international ? "International" : "Domestic"}
              </Label>
              <Switch id="intl" checked={international} onCheckedChange={toggle} />
            </div>
          </div>
        </div>

        <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-3 [scrollbar-width:none]" role="tablist" aria-label="Destinations">
          {filtered.length === 0 && <p className="py-3 text-neutral-500">No destinations match “{query}”.</p>}
          {filtered.map((d) => {
            const on = d.id === active.id;
            return (
              <button
                key={d.id}
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setActiveId(d.id);
                  setShowAll(false);
                }}
                className={cn(
                  "flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  on
                    ? "border-[#10302a] bg-[#10302a] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-[#1f5a4a] hover:text-[#1f5a4a]"
                )}
              >
                <span aria-hidden="true" className="text-xl">{d.emoji}</span>
                {d.name}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-4">
            {visible.map((p) => (
              <Card key={p.id} className="grid gap-0 overflow-hidden rounded-3xl border border-neutral-200 py-0 shadow-sm transition-shadow hover:shadow-lg sm:grid-cols-[40%_1fr]">
                <div className="relative h-48 sm:h-auto sm:min-h-44">
                  <Image src={p.image} alt={p.title} fill sizes="(max-width: 640px) 100vw, 260px" className="object-cover" />
                  <Badge className="absolute left-3 top-3 gap-1 rounded-full border-0 bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#10302a] hover:bg-white/90">
                    <ClockIcon className="size-3" aria-hidden="true" />
                    {p.days} days
                  </Badge>
                </div>

                <div className="flex flex-col gap-2 p-5">
                  <h3 className="text-base font-bold leading-snug text-[#10302a]">{p.title}</h3>
                  <p className="text-sm text-neutral-500">{p.route}</p>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                    <p className="flex flex-col">
                      <span className="text-xs text-neutral-500">From</span>
                      <span className="flex items-baseline gap-2">
                        <strong className="text-lg font-extrabold">{inr(p.price)}</strong>
                        <s className="text-xs text-neutral-400">{inr(p.original)}</s>
                      </span>
                    </p>
                    <div className="flex gap-2">
                      <Link href={`/plans/${p.id}/dates`} className="rounded-full border border-[#10302a]/20 px-4 py-2 text-sm font-semibold text-[#10302a] transition-colors hover:bg-[#10302a]/5">
                        {p.dates} dates
                      </Link>
                      <Link href={`/book/${p.id}`} className="rounded-full bg-[#10302a] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1f5a4a]">
                        Book
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {hiddenCount > 0 && (
              <Button
                variant="outline"
                onClick={() => setShowAll((v) => !v)}
                className="h-12 w-full rounded-full border-[#10302a]/20 text-sm font-semibold text-[#10302a] hover:bg-[#10302a]/5"
              >
                {showAll ? "Show fewer plans" : `Show ${hiddenCount} more plans`}
              </Button>
            )}
          </div>

          <div className="h-80 overflow-hidden rounded-3xl bg-neutral-200 shadow-md lg:sticky lg:top-24 lg:h-[560px]">
            <iframe
              key={active.id}
              title={`Map of ${active.name}`}
              src={mapSrc}
              loading="lazy"
              className="block h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}