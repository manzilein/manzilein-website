import Image from "next/image";

import { domesticDestinations, getPlansFor } from "@/data/data";

const BRAND = "Manzilein";

// Each card has two lines; `mark` says which one gets the mint highlight.
const reasons = [
  { lines: ["Start with a place.", "Find your plan."], mark: 1 },
  { lines: ["Plans and homestays,", "all in one spot."], mark: 0 },
  { lines: ["See the route and price", "before you book."], mark: 1 },
  { lines: ["Pick your dates and", "book online."], mark: 1 },
];

export default function WhyManzilen() {
  // Reuses destination photos already in the project.
  // Replace `image` with your own paths if you want specific shots.
  const images = domesticDestinations
    .slice(0, reasons.length)
    .map((d) => getPlansFor(d.id, d.name)[0].image);

  return (
    <section id="why" className="bg-white py-20">
      <div className="mx-auto w-[min(1240px,100%-32px)] sm:w-[min(1240px,100%-48px)]">
        <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#10302a] sm:text-4xl">
          Why {BRAND}
        </h2>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason, i) => (
            <li
              key={reason.lines.join(" ")}
              className="relative flex items-center gap-4 rounded-2xl border border-neutral-200 p-4 lg:after:absolute lg:after:left-full lg:after:top-1/2 lg:after:h-px lg:after:w-5 lg:after:bg-neutral-200 lg:last:after:hidden"
            >
              <div className="shrink-0 rounded-full border border-neutral-200 p-1">
                <div className="relative size-20 overflow-hidden rounded-full bg-neutral-100 lg:size-16 xl:size-20">
                  <Image src={images[i] ?? images[0]} alt="" fill sizes="80px" className="object-cover" />
                </div>
              </div>

              <p className="text-base leading-relaxed text-neutral-900 lg:text-sm xl:text-base">
                {reason.lines.map((line, j) => (
                  <span key={line} className="block">
                    <span className={j === reason.mark ? "rounded-md bg-emerald-100 box-decoration-clone px-1.5 py-0.5" : "px-1.5"}>
                      {line}
                    </span>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}