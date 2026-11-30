import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { Brands } from "@/components/home/Brands";
import { Categories, EatWatchPlay, FeaturedShops, FindYourWay, MarketPreview, OffersPreview, RentBand, VisitStrip } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <FeaturedShops />
      <Brands />
      <OffersPreview />
      <MarketPreview />
      <EatWatchPlay />
      <FindYourWay />
      <VisitStrip />
      <RentBand />
      <Faq />
    </>
  );
}
