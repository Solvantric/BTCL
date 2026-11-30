import { Suspense } from "react";
import type { Metadata } from "next";
import { Marketplace } from "@/components/market/Marketplace";

export const metadata: Metadata = { title: "Marketplace", description: "Shop products from Bashundhara City stores online — compare shops, filter by price and pick up in-store." };

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Marketplace />
    </Suspense>
  );
}
