import type { Metadata } from "next";
import { OffersPage } from "@/components/site/OffersPage";

export const metadata: Metadata = { title: "Offers & Deals" };
export default function Page() {
  return <OffersPage />;
}
