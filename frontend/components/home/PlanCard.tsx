"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HeartIcon, PlayIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, inr } from "@/lib/utils";
import type { PlanItem } from "@/data/data";

type PlanCardProps = {
  item: PlanItem;
  unit?: string;
  tone?: "dark" | "light";
};

export default function PlanCard({ item, unit = "Days", tone = "dark" }: PlanCardProps) {
  const [idx, setIdx] = useState(0);
  const [liked, setLiked] = useState(false);

  return (
    <article className={cn("flex flex-col", tone === "dark" ? "text-white" : "text-foreground")}>
      <div className="relative h-52 overflow-hidden rounded-md bg-neutral-300 sm:h-60">
        <Image
          src={item.images[idx]}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 70vw, 220px"
          className="object-cover"
        />

        <Button
          variant="ghost"
          size="icon"
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={liked}
          onClick={() => setLiked((v) => !v)}
          className={cn(
            "absolute right-2 top-2 size-8 rounded-full bg-black/35 text-white hover:bg-black/50 hover:text-white",
            liked && "bg-white/90 text-rose-500 hover:bg-white hover:text-rose-500"
          )}
        >
          <HeartIcon className={cn("size-4", liked && "fill-current")} />
        </Button>

        <div className="absolute bottom-12 left-3 flex gap-1.5" role="tablist" aria-label="Photos">
          {item.images.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === idx}
              aria-label={`Photo ${i + 1}`}
              onClick={() => setIdx(i)}
              className={cn("h-1.5 rounded-full bg-white/60 transition-all", i === idx ? "w-4 bg-white" : "w-1.5")}
            />
          ))}
        </div>

        {/* FIXED: Used explicit yellow hex code for the bar */}
        <div className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-between bg-[#ffc83d] pl-2.5">
          <Badge variant="secondary" className="bg-transparent p-0 text-xs font-bold text-[#1d1d1f]">
            {item.days} {unit}
          </Badge>

          {/* FIXED: Added ! (important) to force bg-[#4a4a05] and text-white */}
          <Button
            variant="default"
            nativeButton={false}
            className="h-full rounded-none rounded-tl-xl !bg-[#4a4a05] px-6 font-extrabold !text-white hover:!bg-[#4a4a05]/90"
            render={
              <Link href={`/book/${item.id}`}>
                Book
              </Link>
            }
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-3">
        <p className="flex items-baseline gap-2.5">
          <strong className="text-lg">{inr(item.price)}</strong>
          <s className="text-[13px] opacity-65">{inr(item.original)}</s>
        </p>
        <h3 className="min-h-19 text-sm font-bold leading-snug">{item.title}</h3>

        <Button
          variant="default"
          size="xs"
          nativeButton={false}
          className="self-start rounded justify-between !bg-[#1a2238] !text-white hover:!bg-[#1a2238]/90"
          render={
            <Link href={item.href}>
              <span>{item.cta}</span>
              <PlayIcon className="size-2.5 fill-current ml-2" />
            </Link>
          }
        />
      </div>
    </article>
  );
}