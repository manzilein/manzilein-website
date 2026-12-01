import { Boxes, CalendarPlus, MapPinned } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { ProductListItem } from "@/types/product";

interface Props {
  products: ProductListItem[];
  loading?: boolean;
}

export function DashboardStats({ products, loading }: Props) {
  const week = Date.now() - 7 * 864e5;

  const stats = [
    { label: "Total products", value: products.length, icon: Boxes },
    // no status field yet: all products count as active
    { label: "Active packages", value: products.length, icon: MapPinned },
    {
      label: "Added in last 7 days",
      value: products.filter((p) => +new Date(p.createdAt) > week).length,
      icon: CalendarPlus,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map(({ label, value, icon: Icon }) => (
        <Card key={label}>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="grid size-11 place-items-center rounded-lg bg-accent text-primary">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-2xl font-semibold">{loading ? "—" : value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
