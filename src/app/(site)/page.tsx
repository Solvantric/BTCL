import { Hero } from "@/components/home/Hero";
import { Categories, DineEntertain, ExploreFloors, HowItWorks, LeasingCta, Marquee, OffersBand, OwnersCta, Stats, Trending, VisitStrip } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <Stats />
      <ExploreFloors />
      <Categories />
      <Trending />
      <HowItWorks />
      <OffersBand />
      <DineEntertain />
      <LeasingCta />
      <OwnersCta />
      <VisitStrip />
    </>
  );
}
