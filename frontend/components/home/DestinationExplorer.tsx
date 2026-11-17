"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { SearchIcon } from "lucide-react";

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
    <section id="explore" className="bg-white pb-16 pt-12">
      <div className="mx-auto w-[min(1240px,100%-32px)] sm:w-[min(1240px,100%-48px)]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-65">
            <Input
              type="search"
              placeholder="Search destinations"
              value={query}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
              aria-label="Search destinations"
              className="h-9 rounded-full bg-neutral-100 pr-10 shadow-inner"
            />
            <SearchIcon className="absolute right-3 top-2.5 size-4 text-neutral-400" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-3.5">
            <Label htmlFor="intl" className="text-base font-normal text-muted-foreground">
              {international ? "International" : "Domestic"}
            </Label>
            <Switch id="intl" checked={international} onCheckedChange={toggle} />
          </div>
        </div>

        <div className="flex gap-3.5 overflow-x-auto px-1 pb-3.5 pt-1.5" role="tablist" aria-label="Destinations">
          {filtered.length === 0 && (
            <p className="py-6 text-muted-foreground">No destinations match “{query}”.</p>
          )}
          {filtered.map((d) => (
            <button
              key={d.id}
              role="tab"
              aria-selected={d.id === active.id}
              onClick={() => {
                setActiveId(d.id);
                setShowAll(false);
              }}
              className="group flex shrink-0 cursor-pointer flex-col items-center gap-2 text-[15px] text-neutral-800"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-24 place-items-center rounded-xl bg-card text-5xl shadow-md ring-2 ring-transparent transition-all group-hover:-translate-y-0.5 sm:size-27",
                  d.id === active.id && "ring-secondary shadow-lg"
                )}
              >
                {d.emoji}
              </span>
              {d.name}
            </button>
          ))}
        </div>

        <div className="mt-9 grid items-start gap-7 lg:grid-cols-2">
          <div className="h-full min-h-75 overflow-hidden rounded-2xl bg-neutral-200 shadow-md lg:min-h-105">
            <iframe
              key={active.id}
              title={`Map of ${active.name}`}
              src={mapSrc}
              loading="lazy"
              className="block h-full min-h-75 w-full border-0 lg:min-h-105"
            />
          </div>

          <div className="flex flex-col gap-3.5">
            {visible.map((p) => (
              <Card key={p.id} className="grid min-h-37.5 grid-cols-1 gap-0 overflow-hidden rounded-lg py-0 shadow-md sm:grid-cols-[38%_1fr]">
                <div className="relative h-40 sm:h-auto">
                  <Image src={p.image} alt={p.title} fill sizes="(max-width: 640px) 100vw, 220px" className="object-cover" />
                  <Badge variant="dark" className="absolute bottom-0 left-0 rounded-none rounded-tr-lg px-2.5 py-1 text-[11px]">
                    {p.days} Days
                  </Badge>
                </div>

                <div className="flex flex-col gap-1.5 p-3.5">
                  <h3 className="text-[13px] font-extrabold leading-snug">{p.title}</h3>
                  <p className="text-[10px] text-neutral-600">{p.route}</p>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
                    <p className="flex flex-wrap items-baseline gap-1.5">
                      <small className="w-full text-[10px] text-muted-foreground">from</small>
                      <strong className="text-sm">{inr(p.price)}</strong>
                      <s className="text-[11px] text-red-400">{inr(p.original)}</s>
                    </p>
                    <div className="flex gap-2">
                      {/* FIXED: Book Button */}
                      <Button
                        variant="olive"
                        size="sm"
                        nativeButton={false}
                        className="border-2 border-olive font-extrabold"
                        render={<Link href={`/book/${p.id}`}>Book</Link>}
                      />

                      {/* FIXED: See Dates Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        className="border-2 border-secondary bg-[#fffbe0] font-extrabold text-olive hover:bg-secondary"
                        render={<Link href={`/plans/${p.id}/dates`}>See {p.dates} Dates</Link>}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {hiddenCount > 0 && (
          <Button variant="muted" onClick={() => setShowAll((v) => !v)} className="mt-9 h-14 w-full rounded-xl text-[15px] font-normal">
            {showAll ? "Show Fewer Plans" : `See ${hiddenCount} More Plans`}
          </Button>
        )}
      </div>
    </section>
  );
}