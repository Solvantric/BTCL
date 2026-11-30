import type { Metadata } from "next";
import { Checkout } from "@/components/market/Checkout";

export const metadata: Metadata = { title: "Checkout" };
export default function Page() {
  return <Checkout />;
}
