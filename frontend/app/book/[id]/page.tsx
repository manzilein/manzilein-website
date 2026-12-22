// app/book/[id]/page.tsx
import { Suspense } from "react";
import ProductDetailView from "@/components/product/ProductDetailView";

async function ProductContent({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    return <ProductDetailView id={id} />;
}

export default function BookPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        // The header is fixed (h-16), so push the page content below it
        <div className="pt-16">
            <Suspense fallback={<DetailFallback />}>
                <ProductContent params={params} />
            </Suspense>
        </div>
    );
}

function DetailFallback() {
    return (
        <main className="bg-[#f6f4ee] pb-16 pt-6">
            <div className="mx-auto grid w-full max-w-6xl animate-pulse gap-8 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
                <div className="space-y-4">
                    <div className="aspect-[16/9] rounded-3xl bg-neutral-200" />
                    <div className="h-8 w-2/3 rounded bg-neutral-200" />
                    <div className="h-4 w-full rounded bg-neutral-200" />
                </div>
                <div className="h-72 rounded-3xl bg-neutral-200" />
            </div>
        </main>
    );
}