"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRightIcon, CompassIcon } from "lucide-react";
import PlanCard from "@/components/home/PlanCard";
import { toPlanItem } from "@/components/home/toPlanItem";
import { useCityProducts } from "@/hooks/use-locations";

// Grey block with a light band sweeping across it
function Shimmer({ className = "" }: { className?: string }) {
    return (
        <div className={`relative overflow-hidden bg-neutral-200 ${className}`}>
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </div>
    );
}

function CardSkeleton() {
    return (
        <li className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-black/10" aria-hidden="true">
            <Shimmer className="h-48" />
            <div className="flex flex-col gap-3 p-4">
                <Shimmer className="h-4 w-4/5 rounded-md" />
                <Shimmer className="h-3 w-3/5 rounded-md" />
                <Shimmer className="mt-4 h-6 w-2/5 rounded-md" />
            </div>
        </li>
    );
}

// "west-bengal" -> "West Bengal", used until the real names arrive
const prettify = (slug: string) => slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function Message({ title, text }: { title: string; text: string }) {
    return (
        <div className="mt-12 flex flex-col items-center rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-[#10302a]/10 text-[#10302a]">
                <CompassIcon className="size-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-[#10302a]">{title}</h2>
            <p className="mt-2 max-w-md text-neutral-600">{text}</p>
            <Link
                href="/locations"
                className="mt-6 rounded-full bg-[#10302a] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1f5a4a]"
            >
                Browse all trips
            </Link>
        </div>
    );
}

export default function CityTripsPage() {
    const { state, city: citySlug } = useParams<{ state: string; city: string }>();
    const { city, products, loading, notFound, error, reload } = useCityProducts(state, citySlug);

    const cityName = city?.name ?? prettify(citySlug);
    const stateName = city?.state.name ?? prettify(state);

    return (
        <main className="min-h-screen bg-[#f5f7f4] pb-20 pt-28">
            {/* Keyframes for the shimmer sweep */}
            <style>{`@keyframes shimmer { 100% { transform: translateX(100%); } }`}</style>

            <div className="mx-auto w-[min(1240px,100%-32px)] sm:w-[min(1240px,100%-48px)]">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-neutral-500">
                    <Link href="/locations" className="hover:underline">Locations</Link>
                    <ChevronRightIcon className="size-4" aria-hidden="true" />
                    <span>{stateName}</span>
                    <ChevronRightIcon className="size-4" aria-hidden="true" />
                    <span className="font-medium text-[#10302a]" aria-current="page">{cityName}</span>
                </nav>

                {notFound ? (
                    <Message
                        title="We couldn’t find this place"
                        text="The link may be outdated, or the place may have been removed. Try browsing all our trips instead."
                    />
                ) : (
                    <>
                        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#10302a] sm:text-4xl">
                            Trips to {cityName}
                        </h1>
                        {city?.description && <p className="mt-2 max-w-2xl text-neutral-600">{city.description}</p>}
                        {loading ? (
                            <Shimmer className="mt-3 h-4 w-32 rounded-md" />
                        ) : (
                            !error && products.length > 0 && (
                                <p className="mt-2 text-neutral-600">
                                    {products.length} {products.length === 1 ? "trip" : "trips"} available
                                </p>
                            )
                        )}

                        {error && (
                            <div className="mt-10 text-neutral-600">
                                <p>{error}</p>
                                <button onClick={reload} className="mt-2 cursor-pointer font-semibold underline">
                                    Try again
                                </button>
                            </div>
                        )}

                        {!loading && !error && products.length === 0 && (
                            <Message
                                title={`No trips to ${cityName} yet`}
                                text="We don’t have any departures here right now, but new trips are added often. Check back soon, or explore what’s available elsewhere."
                            />
                        )}

                        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy={loading}>
                            {loading && Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}
                            {products.map((p) => (
                                <li key={p.id}>
                                    <PlanCard item={toPlanItem(p)} tone="light" />
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </main>
    );
}