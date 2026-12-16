"use client";
import { cn } from "@/lib/utils";

export interface LocationOption {
    id: string;
    name: string;
    /** small grey text after the name, e.g. the parent state of a city */
    hint?: string;
}

export interface SelectedLocation {
    id: string;
    isPrimary: boolean;
}

// first item becomes primary when nobody is flagged (same rule as the backend)
export const ensurePrimary = (list: SelectedLocation[]): SelectedLocation[] => {
    if (list.length === 0 || list.some((l) => l.isPrimary)) return list;
    return list.map((l, i) => ({ ...l, isPrimary: i === 0 }));
};

interface Props {
    options: LocationOption[];
    value: SelectedLocation[];
    onChange: (next: SelectedLocation[]) => void;
    /** states and cities have a primary one, tourist spots do not */
    allowPrimary?: boolean;
    loading?: boolean;
    emptyText: string;
}

export function LocationPicker({
    options,
    value,
    onChange,
    allowPrimary = false,
    loading,
    emptyText,
}: Props) {
    const selected = new Map(value.map((v) => [v.id, v]));

    const toggle = (id: string) => {
        if (selected.has(id)) {
            const next = value.filter((v) => v.id !== id);
            onChange(allowPrimary ? ensurePrimary(next) : next);
            return;
        }
        // array position = display order, so new picks go to the end
        const next = [...value, { id, isPrimary: false }];
        onChange(allowPrimary ? ensurePrimary(next) : next);
    };

    const setPrimary = (id: string) =>
        onChange(value.map((v) => ({ ...v, isPrimary: v.id === id })));

    if (loading) {
        return <p className="text-sm text-muted-foreground">Loading…</p>;
    }
    if (options.length === 0) {
        return <p className="text-sm text-muted-foreground">{emptyText}</p>;
    }

    return (
        <div className="grid gap-2 sm:grid-cols-2">
            {options.map((o) => {
                const sel = selected.get(o.id);
                return (
                    <div
                        key={o.id}
                        className={cn(
                            "flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm",
                            sel && "border-primary bg-primary/5"
                        )}
                    >
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                            <input
                                type="checkbox"
                                className="size-4"
                                checked={!!sel}
                                onChange={() => toggle(o.id)}
                            />
                            <span className="truncate">
                                {o.name}
                                {o.hint && (
                                    <span className="ml-1 text-xs text-muted-foreground">
                                        ({o.hint})
                                    </span>
                                )}
                            </span>
                        </label>

                        {allowPrimary && sel && (
                            <label className="flex shrink-0 cursor-pointer items-center gap-1 text-xs text-muted-foreground">
                                <input
                                    type="radio"
                                    className="size-3.5"
                                    checked={sel.isPrimary}
                                    onChange={() => setPrimary(o.id)}
                                />
                                Primary
                            </label>
                        )}
                    </div>
                );
            })}
        </div>
    );
}