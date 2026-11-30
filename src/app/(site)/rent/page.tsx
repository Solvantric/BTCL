import { Suspense } from "react";
import type { Metadata } from "next";
import { RentPage } from "@/components/floor/RentPage";

export const metadata: Metadata = { title: "Rent a Space", description: "Vacant shops at Bashundhara City with size, rent, service charge and location." };
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <RentPage />
    </Suspense>
  );
}
