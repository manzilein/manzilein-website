"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRightIcon, XIcon } from "lucide-react";
// Point this at the file that holds your admin hook
import { useLocations, useStateCities } from "../../hooks/use-locations";
import { cn } from "@/lib/utils";


export default function LocationMenu({ onClose }: { onClose: () => void }) {
    // Check "state" against your LocationKind type
    const states = useLocations("states", { limit: 100 });
    const [selected, setSelected] = useState<string>();

    // First state is selected until the user picks another
    const active = states.items.find((s) => s.id === selected) ?? states.items[0];
    const image = active && "image" in active ? (active.image as string | undefined) : undefined;

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <>
            <div className="fixed inset-x-0 bottom-0 top-16 z-30 bg-black/40" onClick={onClose} aria-hidden="true" />

            <div
                id="location-menu"
                role="dialog"
                aria-label="Locations"
                className="fixed left-1/2 top-[4.5rem] z-30 grid h-[min(640px,100dvh-6rem)] w-[min(1240px,100%-24px)] -translate-x-1/2 grid-cols-[42%_1fr] overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-2xl md:grid-cols-[260px_1fr] lg:grid-cols-[260px_1fr_400px]"
            >
                {/* Left: states */}
                <div className="overflow-y-auto border-r border-neutral-100 p-3 md:p-5">
                    {states.loading && <p className="p-3 text-sm text-neutral-500">Loading states…</p>}
                    {states.error && (
                        <div className="p-3 text-sm text-neutral-600">
                            <p>Couldn’t load states.</p>
                            <button onClick={() => states.reload()} className="mt-2 cursor-pointer font-semibold underline">
                                Try again
                            </button>
                        </div>
                    )}
                    {!states.loading && !states.error && states.items.length === 0 && <p className="p-3 text-sm text-neutral-500">No states yet.</p>}

                    <ul>
                        {states.items.map((s) => (
                            <li key={s.id}>
                                <button
                                    type="button"
                                    aria-pressed={s.id === active?.id}
                                    onClick={() => setSelected(s.id)}
                                    onMouseEnter={() => setSelected(s.id)}
                                    className={cn(
                                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-3 text-left text-sm hover:bg-neutral-100 md:px-5 md:text-base",
                                        s.id === active?.id && "bg-neutral-100 font-medium"
                                    )}
                                >
                                    {s.name}
                                    <ChevronRightIcon className="size-4 shrink-0" aria-hidden="true" />
                                </button>
                            </li>
                        ))}
                    </ul>

                    <Link href="/locations" onClick={onClose} className="mt-3 inline-block px-3 py-2 text-sm font-semibold underline md:px-5">
                        See all
                    </Link>
                </div>

                {/* Middle: cities of the active state */}
                <div className="overflow-y-auto p-4 md:p-11">
                    <div className="flex items-start justify-between gap-3">
                        <h2 className="font-display text-xl font-extrabold md:text-3xl">{active?.name}</h2>
                        <button type="button" onClick={onClose} aria-label="Close locations" className="cursor-pointer rounded-full p-1.5 hover:bg-neutral-100 lg:hidden">
                            <XIcon className="size-5" />
                        </button>
                    </div>

                    {/* key remounts the list per state, so the previous state's cities never linger */}
                    {active && <CityList key={active.slug} stateSlug={active.slug} onClose={onClose} />}
                </div>

                {/* Right: state image */}
                <div className="relative hidden bg-neutral-200 lg:block">
                    {image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={image} alt={active?.name ?? ""} className="absolute inset-0 h-full w-full object-cover" />
                    )}
                    {active && (
                        <Link
                            href={`/locations/${active.slug}`}
                            onClick={onClose}
                            className="absolute bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-5 py-3 font-semibold shadow-lg hover:bg-neutral-100"
                        >
                            Explore {active.name}
                        </Link>
                    )}
                </div>
            </div>
        </>
    );
}

function CityList({ stateSlug, onClose }: { stateSlug: string; onClose: () => void }) {
    const cities = useStateCities(stateSlug);

    if (cities.loading) return <p className="mt-6 text-sm text-neutral-500">Loading cities…</p>;
    if (cities.error) return <p className="mt-6 text-sm text-neutral-600">{cities.error}</p>;
    if (cities.items.length === 0) return <p className="mt-6 text-sm text-neutral-500">No cities here yet.</p>;

    return (
        <ul className="mt-5 grid gap-x-6 md:grid-cols-3">
            {cities.items.map((c) => (
                <li key={c.id}>
                    <Link
                        href={`/locations/${stateSlug}/${c.slug}`}
                        onClick={onClose}
                        className="block py-2.5 text-sm hover:underline md:text-base"
                    >
                        {c.name}
                    </Link>
                </li>
            ))}
        </ul>
    );
}

