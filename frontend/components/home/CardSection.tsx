import PlanCard from "./PlanCard";
import { cn } from "@/lib/utils";
import type { PlanItem } from "@/data/data";

type CardSectionProps = {
  id: string;
  title: string;
  items: PlanItem[];
  variant?: "dark" | "light";
  unit?: string;
};

export default function CardSection({ id, title, items, variant = "dark", unit = "Days" }: CardSectionProps) {
  const dark = variant === "dark";

  return (
    <section
      id={id}
      className={cn(
        "pb-16",
        dark ? "bg-linear-to-b from-[#a63b0b] to-[#b84614] pt-28" : "bg-mint pt-14"
      )}
    >
      <div className="mx-auto w-[min(1240px,100%-32px)] sm:w-[min(1240px,100%-48px)]">
        <h2 className={cn("mb-6 text-3xl font-extrabold sm:text-4xl", dark ? "text-white" : "text-primary")}>
          {title}
        </h2>

        <div role="list" className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-3">
          {items.map((item) => (
            <div role="listitem" key={item.id} className="w-47.5 shrink-0 snap-start sm:w-55">
              <PlanCard item={item} unit={unit} tone={variant} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
