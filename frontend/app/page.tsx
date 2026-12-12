// app/page.tsx
import Hero from "@/components/home/Hero";
import CardSection from "@/components/home/CardSection";
import DestinationExplorer from "@/components/home/DestinationExplorer";
import TrustSection from "@/components/home/TrustSection";
import { homestays } from "@/data/data";

export default function Home() {
  return (
    <>
      <Hero />

      {/* Only products flagged isQuickGetaway = true */}
      <CardSection
        id="quick-plans"
        title="Quick getaways"
        subtitle="Short group departures that fit into a long weekend."
        variant="dark"
        source="quick-getaways"
      />

      <CardSection
        id="stays"
        title="Stay with locals"
        subtitle="Verified homestays run by hosts who live there."
        variant="light"
        items={homestays}
        unit="Nights"
      />

      <DestinationExplorer />
      <TrustSection />
    </>
  );
}