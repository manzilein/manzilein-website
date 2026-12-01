"use client";

import PlanCard from "./PlanCard";
import type { PlanCardItem } from "./PlanCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
// TODO: adjust to where your hook file lives
import { useProducts } from "@/hooks/useProducts";

type CardSectionProps = {
  id: string;
  title: string;
  subtitle?: string;
  items?: PlanCardItem[];
  /** "products" = load the items from the admin products (useProducts) instead of `items` */
  source?: "products";
  variant?: "dark" | "light";
  unit?: string;
};

const PLACEHOLDER = "https://picsum.photos/seed/manzilein-plan/600/450";

/* ---- Maps a backend product (Prisma shape) to what PlanCard needs ---- */
function toPlanItem(product: unknown): PlanCardItem {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = product as Record<string, any>;

  // heroImage first, then gallery photo1..photo4 (photo4 can be null)
  const g = p.gallery ?? {};
  const images = [p.heroImage, g.photo1, g.photo2, g.photo3, g.photo4].filter(
    (u): u is string => typeof u === "string" && u.length > 0
  );

  const departures = Array.isArray(p.departures) ? p.departures.length : 0;

  return {
    id: String(p.id),
    days: Number(p.durationDays ?? 0),
    price: Number(p.packagePrice ?? 0), // Prisma Decimal may arrive as a string
    title: p.title ?? "Untitled plan",
    subtitle: p.subtitle ?? null,
    images: images.length ? images : [PLACEHOLDER],
    // no original/MRP on products, so no strike-through price or "% off" is shown
    cta: departures > 0 ? `See ${departures} ${departures === 1 ? "date" : "dates"}` : "View details",
    href: `/plans/${p.id}/dates`,
  };
}

export default function CardSection(props: CardSectionProps) {
  // Hooks can't be conditional, so the product-backed version is its own component
  return props.source === "products" ? <ProductsCardSection {...props} /> : <CardShell {...props} />;
}

function ProductsCardSection(props: CardSectionProps) {
  const { products, loading, error, reload } = useProducts();
  const dark = (props.variant ?? "dark") === "dark";

  return (
    <CardShell {...props} items={products.map(toPlanItem)}>
      {loading && (
        <div className="flex gap-5 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={cn("h-[420px] w-64 shrink-0 animate-pulse rounded-3xl sm:w-72", dark ? "bg-white/10" : "bg-neutral-200")} />
          ))}
        </div>
      )}

      {!loading && (error || products.length === 0) && (
        <div className={dark ? "text-white" : "text-[#10302a]"}>
          <p className="opacity-70">{error ? error : "New plans are on the way."}</p>
          {error && (
            <Button onClick={reload} className="mt-4 rounded-full bg-[#f5b82e] px-6 font-semibold text-[#10302a] hover:bg-[#ffc94d]">
              Try again
            </Button>
          )}
        </div>
      )}
    </CardShell>
  );
}

function CardShell({
  id,
  title,
  subtitle,
  items = [],
  variant = "dark",
  unit = "Days",
  children,
}: CardSectionProps & { children?: React.ReactNode }) {
  const dark = variant === "dark";

  return (
    <section id={id} className={cn("pb-20", dark ? "bg-[#10302a] pt-32" : "bg-[#f5f7f4] pt-20")}>
      <div className="mx-auto w-[min(1240px,100%-32px)] sm:w-[min(1240px,100%-48px)]">
        <div className="mb-8">
          <h2 className={cn("font-display text-3xl font-extrabold tracking-tight sm:text-4xl", dark ? "text-white" : "text-[#10302a]")}>
            {title}
          </h2>
          {subtitle && (
            <p className={cn("mt-2 max-w-xl", dark ? "text-white/70" : "text-neutral-600")}>{subtitle}</p>
          )}
        </div>

        {children ?? null}

        {items.length > 0 && (
          <div role="list" className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
            {items.map((item) => (
              <div role="listitem" key={item.id} className="w-64 shrink-0 snap-start sm:w-72">
                <PlanCard item={item} unit={unit} tone={variant} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}