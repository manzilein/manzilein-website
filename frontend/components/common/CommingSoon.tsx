// components/common/ComingSoon.tsx
import Link from "next/link";
import { ArrowLeftIcon, CompassIcon, TentIcon } from "lucide-react";

type ComingSoonProps = {
    /** Name of the section that is not live yet, e.g. "Stays" */
    feature?: string;
    description?: string;
};

export default function ComingSoon({
    feature = "This section",
    description = "We are still putting the finishing touches on it. In the meantime, explore our quick getaways.",
}: ComingSoonProps) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#10302a] px-4 pb-16 pt-28 text-white">
            <div className="mx-auto max-w-xl text-center">
                <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-white/10">
                    <TentIcon className="size-10 text-[#f5b82e]" aria-hidden="true" />
                </div>

                <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-[#f5b82e]">
                    Coming soon
                </p>
                <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                    {feature} is on its way
                </h1>
                <p className="mt-4 text-base leading-relaxed text-white/75">
                    {description}
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                        href="/"
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f5b82e] px-6 text-sm font-semibold text-[#10302a] transition hover:bg-[#ffc94d]"
                    >
                        <ArrowLeftIcon className="size-4" aria-hidden="true" />
                        Back to home
                    </Link>
                    <Link
                        href="/#quick-plans"
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                        <CompassIcon className="size-4" aria-hidden="true" />
                        Explore quick getaways
                    </Link>
                </div>
            </div>
        </main>
    );
}