"use client";
import { useId, useState } from "react";
import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { CalendarIcon, MapPinIcon, SearchIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MonthPicker from "./MonthPeaker";
import { useLocationSearch, type SearchLocation } from "@/hooks/useLocationSearch";

// This is the search form that used to live inline in Hero.tsx: same markup,
// same layout. It was moved here so the /search page can reuse it. Additions:
// the destination autocomplete, a styled month picker (still produces YYYY-MM)
// and the submit handler that builds /search?locationId=...&when=YYYY-MM.

const TYPE_LABEL = { state: "State", city: "City", spot: "Tourist spot" } as const;

interface SearchBarProps {
    /** Positioning/width classes. Hero passes its absolute overlay classes. */
    className?: string;
    initialLocation?: SearchLocation | null;
    initialWhen?: string;
}

export default function SearchBar({ className = "", initialLocation = null, initialWhen = "" }: SearchBarProps) {
    const router = useRouter();
    const listId = useId();

    const [query, setQuery] = useState(initialLocation?.name ?? "");
    const [selected, setSelected] = useState<SearchLocation | null>(initialLocation);
    const [when, setWhen] = useState(initialWhen);
    const [open, setOpen] = useState(false);
    const [highlight, setHighlight] = useState(-1);
    const [needsPick, setNeedsPick] = useState(false);

    // Only search while the user is typing a destination, not after one is chosen
    const { options, searching, error } = useLocationSearch(selected ? "" : query);
    const showList = open && !selected && query.trim().length > 0;

    const choose = (loc: SearchLocation) => {
        setSelected(loc);
        setQuery(loc.name);
        setOpen(false);
        setHighlight(-1);
        setNeedsPick(false);
    };

    const clear = () => {
        setSelected(null);
        setQuery("");
        setOpen(false);
        setHighlight(-1);
        setNeedsPick(false);
    };

    const onWhereChange = (e: ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        setSelected(null); // typing again drops the previously chosen destination
        setOpen(true);
        setHighlight(-1);
        setNeedsPick(false);
    };

    const onWhereKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Escape") {
            setOpen(false);
            return;
        }
        if (!showList && (e.key === "ArrowDown" || e.key === "ArrowUp") && query.trim() && !selected) {
            setOpen(true);
            return;
        }
        if (!showList || options.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlight((i) => (i + 1) % options.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlight((i) => (i <= 0 ? options.length - 1 : i - 1));
        } else if (e.key === "Enter") {
            // Pick from the list instead of submitting; Enter again then submits
            e.preventDefault();
            choose(options[highlight >= 0 ? highlight : 0]);
        }
    };

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (query.trim() && !selected) {
            // Free text can't be searched by ID, so ask for a pick from the list
            setNeedsPick(true);
            setOpen(true);
            return;
        }
        const params = new URLSearchParams();
        if (selected) params.set("locationId", selected.id);
        if (when) params.set("when", when);
        const qs = params.toString();
        router.push(qs ? `/search?${qs}` : "/search");
    };

    // rounded-none + a little horizontal padding (cancelled by -mx-1 so the text still lines up
    // with the label) stops the input's corner radius from clipping the first typed letter.
    const field =
        "h-auto -mx-1 w-[calc(100%+0.5rem)] rounded-none border-0 bg-transparent px-1 py-0.5 text-base font-medium shadow-none placeholder:text-neutral-400 focus-visible:ring-0";

    return (
        <form
            onSubmit={onSubmit}
            role="search"
            className={`grid gap-3 rounded-3xl bg-white p-3 shadow-2xl shadow-black/20 sm:grid-cols-[1fr_1fr_auto] sm:items-center sm:rounded-full sm:p-2.5 sm:pl-4 ${className}`}
        >
            <div className="relative flex items-center gap-3 px-3 py-1">
                <MapPinIcon className="size-5 shrink-0 text-[#1f5a4a]" aria-hidden="true" />
                <div className="flex-1">
                    <Label htmlFor="where" className="text-xs font-semibold text-neutral-500">Where to?</Label>
                    <Input
                        id="where"
                        placeholder="Anywhere in India"
                        value={query}
                        onChange={onWhereChange}
                        onFocus={() => setOpen(true)}
                        onBlur={() => setOpen(false)}
                        onKeyDown={onWhereKeyDown}
                        autoComplete="off"
                        role="combobox"
                        aria-expanded={showList}
                        aria-controls={listId}
                        aria-autocomplete="list"
                        aria-activedescendant={highlight >= 0 ? `${listId}-${highlight}` : undefined}
                        className={field}
                    />
                </div>
                {query && (
                    <button
                        type="button"
                        aria-label="Clear destination"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={clear}
                        className="rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                    >
                        <XIcon className="size-4" aria-hidden="true" />
                    </button>
                )}

                {needsPick && (
                    <p role="alert" className="absolute left-11 top-full -mt-1 text-xs font-medium text-red-600">
                        Choose a destination from the suggestions
                    </p>
                )}

                {showList && (
                    <ul
                        id={listId}
                        role="listbox"
                        // keeps focus in the input so clicking an option doesn't blur-close the list first
                        onMouseDown={(e) => e.preventDefault()}
                        className="absolute left-0 top-full z-50 mt-3 max-h-80 w-full min-w-[300px] overflow-auto rounded-2xl border bg-white py-2 text-left shadow-xl"
                    >
                        {options.map((loc, i) => (
                            <li
                                key={loc.id}
                                id={`${listId}-${i}`}
                                role="option"
                                aria-selected={i === highlight}
                                onMouseEnter={() => setHighlight(i)}
                                onClick={() => choose(loc)}
                                className={`flex cursor-pointer items-start gap-3 px-4 py-2.5 ${i === highlight ? "bg-neutral-100" : ""}`}
                            >
                                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-[#1f5a4a]" aria-hidden="true" />
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-neutral-900">{loc.name}</span>
                                    <span className="block truncate text-xs text-neutral-500">
                                        {TYPE_LABEL[loc.type]}
                                        {loc.parent ? ` · ${loc.parent}` : " · India"}
                                    </span>
                                </span>
                            </li>
                        ))}
                        {options.length === 0 && (
                            <li className="px-4 py-3 text-sm text-neutral-500" role="presentation">
                                {error
                                    ? "Couldn't load destinations. Try again."
                                    : searching
                                        ? "Searching…"
                                        : `No destinations match “${query.trim()}”`}
                            </li>
                        )}
                    </ul>
                )}
            </div>

            <div className="flex items-center gap-3 border-t px-3 py-1 sm:border-l sm:border-t-0">
                <CalendarIcon className="size-5 shrink-0 text-[#1f5a4a]" aria-hidden="true" />
                <div className="flex-1">
                    <Label htmlFor="when" className="text-xs font-semibold text-neutral-500">When?</Label>
                    <MonthPicker id="when" value={when} onChange={setWhen} />
                </div>
            </div>

            <Button type="submit" size="lg" className="h-12 rounded-full bg-[#10302a] px-8 text-base font-semibold text-white hover:bg-[#1f5a4a] sm:h-14">
                <SearchIcon className="mr-2 size-5" aria-hidden="true" />
                Search trips
            </Button>
        </form>
    );
}