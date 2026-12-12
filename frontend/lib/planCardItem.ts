// lib/planCard.ts
import type { ProductListItem } from "@/types/product";
import type { PlanCardItem } from "@/components/home/PlanCard";

export function toPlanCardItem(p: ProductListItem): PlanCardItem {
    const hasOffer = p.offerPrice != null && p.offerPrice < p.packagePrice;
    return {
        id: p.id,
        title: p.title,
        subtitle: p.subtitle,
        images: p.images,
        days: p.durationDays,
        price: hasOffer ? p.offerPrice! : p.packagePrice,   // what the customer pays
        original: hasOffer ? p.packagePrice : undefined,    // struck-through price
    } as PlanCardItem;
}