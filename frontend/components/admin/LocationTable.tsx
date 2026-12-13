"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LOCATION_META, type LocationKind } from "@/app/lib/locationConfig";
import type { City, LocationItem, State, TouristSpot } from "@/types/location";

const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const HEADERS: Record<LocationKind, string[]> = {
    states: ["Cities", "Products"],
    cities: ["State", "Spots", "Products"],
    "tourist-spots": ["City", "State", "Products"],
};

function extraCells(kind: LocationKind, item: LocationItem): ReactNode[] {
    if (kind === "states") {
        const s = item as State;
        return [s._count?.cities ?? 0, s._count?.products ?? 0];
    }
    if (kind === "cities") {
        const c = item as City;
        return [c.state?.name ?? "—", c._count?.spots ?? 0, c._count?.products ?? 0];
    }
    const t = item as TouristSpot;
    return [t.city?.name ?? "—", t.city?.state.name ?? "—", t._count?.products ?? 0];
}

interface Props {
    kind: LocationKind;
    items: LocationItem[];
    onDelete: (item: LocationItem) => void;
}

export function LocationTable({ kind, items, onDelete }: Props) {
    return (
        <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-20">Image</TableHead>
                        <TableHead>{LOCATION_META[kind].singular}</TableHead>
                        {HEADERS[kind].map((h) => (
                            <TableHead key={h}>{h}</TableHead>
                        ))}
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {items.map((item) => (
                        <TableRow key={item.id}>
                            <TableCell>
                                {item.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={item.image} alt={item.name} className="size-14 rounded-md object-cover" />
                                ) : (
                                    <div className="grid size-14 place-items-center rounded-md bg-muted text-muted-foreground">
                                        <MapPin className="size-5" />
                                    </div>
                                )}
                            </TableCell>
                            <TableCell>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-muted-foreground">{item.slug}</p>
                            </TableCell>
                            {extraCells(kind, item).map((v, i) => (
                                <TableCell key={i}>{v}</TableCell>
                            ))}
                            <TableCell>{fmt(item.createdAt)}</TableCell>
                            <TableCell className="whitespace-nowrap text-right">
                                <Link
                                    href={`/admin/locations/${kind}/${item.id}/edit`}
                                    className="inline-flex size-9 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground"
                                    aria-label="Edit"
                                >
                                    <Pencil className="size-4" />
                                </Link>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Delete"
                                    className="text-destructive"
                                    onClick={() => onDelete(item)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}