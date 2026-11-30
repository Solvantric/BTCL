import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { Brands } from "@/components/home/Brands";
import { Categories } from "@/components/home/Categories";
import { Gallery } from "@/components/home/Gallery";
import { TopRated } from "@/components/home/TopRated";
import { EatWatchPlay, FindYourWay, MarketPreview, OffersPreview, RentBand, VisitStrip } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <TopRated />
      <Brands />
      <OffersPreview />
      <MarketPreview />
      <EatWatchPlay />
      <Gallery />
      <FindYourWay />
      <VisitStrip />
      <RentBand />
      <Faq />
    </>
  );
}
