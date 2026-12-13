"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocationOptions, useLocations } from "@/hooks/use-locations";
import { LOCATION_META, type LocationKind } from "@/app/lib/locationConfig";
import type { LocationItem } from "@/types/location";
import { DeleteLocationDialog } from "./DeleteLocaionDatalog";
import { LocationKindTabs } from "./LocationKindTabs";
import { LocationTable } from "./LocationTable";
import { LocationsState } from "./LocationsState";

const PAGE_SIZE = 10;

export function LocationsManager({ kind }: { kind: LocationKind }) {
    const meta = LOCATION_META[kind];
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [parentId, setParentId] = useState("");
    const [target, setTarget] = useState<LocationItem | null>(null);

    // search as you type, after a short pause
    useEffect(() => {
        const t = setTimeout(() => {
            setQuery(search.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(t);
    }, [search]);

    const parentOptions = useLocationOptions(meta.parent?.kind);

    const { items, meta: pageMeta, loading, fetching, error, reload } = useLocations(kind, {
        page,
        limit: PAGE_SIZE,
        search: query || undefined,
        ...(meta.parent && parentId ? { [meta.parent.field]: parentId } : {}),
    });

    // deleted the last row of the last page -> step back one page
    useEffect(() => {
        if (!loading && !fetching && items.length === 0 && page > 1) setPage((p) => p - 1);
    }, [loading, fetching, items.length, page]);

    const filtered = !!query || !!parentId;
    const lower = meta.plural.toLowerCase();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <LocationKindTabs kind={kind} basePath="/admin/locations" />

                <Link
                    href={`/admin/locations/create?type=${kind}`}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                    <Plus className="size-4" />
                    Create {meta.singular.toLowerCase()}
                </Link>
            </div>

            <div className="flex flex-wrap gap-2">
                <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Search ${lower}...`}
                    className="max-w-xs"
                />

                {meta.parent && (
                    <select
                        className="h-10 rounded-md border bg-background px-3 text-sm"
                        value={parentId}
                        onChange={(e) => {
                            setParentId(e.target.value);
                            setPage(1);
                        }}
                        aria-label={`Filter by ${meta.parent.label.toLowerCase()}`}
                    >
                        <option value="">All {meta.parent.label.toLowerCase()}s</option>
                        {parentOptions.map((o) => (
                            <option key={o.id} value={o.id}>
                                {o.name}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            <LocationsState
                loading={loading}
                error={error}
                empty={!items.length}
                retry={reload}
                emptyText={filtered ? `No ${lower} match your filters.` : `No ${lower} yet.`}
                createHref={filtered ? undefined : `/admin/locations/create?type=${kind}`}
                createLabel={`Create your first ${meta.singular.toLowerCase()}`}
            >
                <div className={fetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
                    <LocationTable kind={kind} items={items} onDelete={setTarget} />
                </div>

                {pageMeta && pageMeta.totalPages > 1 && (
                    <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Page {pageMeta.page} of {pageMeta.totalPages} · {pageMeta.total} total
                        </span>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= pageMeta.totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </LocationsState>

            <DeleteLocationDialog kind={kind} target={target} onClose={() => setTarget(null)} />
        </div>
    );
}