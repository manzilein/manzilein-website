import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trustPoints } from "@/data/data";

export default function TrustSection() {
  return (
    <section id="trust" className="bg-background px-4 pb-28 pt-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-11 text-center text-3xl font-extrabold sm:text-5xl">Book With Confidence</h2>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {trustPoints.map((t) => (
            <Card key={t.title} className="gap-3 border-2 border-neutral-300 py-6 text-center transition-all hover:-translate-y-1 hover:shadow-lg">
              <CardHeader className="items-center">
                <span className="text-4xl" aria-hidden="true">{t.icon}</span>
                <CardTitle className="text-base">{t.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-[13px] leading-relaxed">{t.text}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="mx-auto mt-13 max-w-3xl text-center text-[13px] leading-7 text-neutral-500">
          India is a country that rewards the slow traveller. From the high passes of Ladakh to the
          ruined boulder cities of Hampi, from Rajasthan&apos;s golden forts to the misty valleys of
          Arunachal, every region has its own rhythm. Manzilein pairs small-group departures with
          hosts who actually live where you stay, so you eat what locals eat, walk where locals walk
          and come home with stories instead of a checklist. Pick a plan, pick a date, and let us
          handle the rest.
        </p>
      </div>
    </section>
  );
}
