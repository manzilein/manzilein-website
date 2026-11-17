"use client"
import Hero from "@/components/home/Hero";
import CardSection from "@/components/home/CardSection";
import DestinationExplorer from "@/components/home/DestinationExplorer";
import TrustSection from "@/components/home/TrustSection";
import { quickPlans, homestays } from "@/data/data";

export default function Home() {

  return (
    <>
      <Hero />
      <CardSection id="quick-plans" title="Quick Plans" variant="dark" items={quickPlans} />
      <CardSection id="stays" title="We All need a Home" variant="light" items={homestays} unit="Nights" />
      <DestinationExplorer />
      <TrustSection />
    </>
  );
}
