import type { Metadata } from "next";
import { VisitPage } from "@/components/site/VisitPage";

export const metadata: Metadata = { title: "Plan Your Visit" };
export default function Page() {
  return <VisitPage />;
}
