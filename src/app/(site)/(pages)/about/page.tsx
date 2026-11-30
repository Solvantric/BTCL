import type { Metadata } from "next";
import { AboutPage } from "@/components/site/AboutPage";

export const metadata: Metadata = { title: "About", description: "About Bashundhara City Shopping Complex, Panthapath, Dhaka." };
export default function Page() {
  return <AboutPage />;
}
