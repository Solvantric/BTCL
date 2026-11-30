import type { Metadata } from "next";
import { ContactPage } from "@/components/site/ContactPage";

export const metadata: Metadata = { title: "Contact", description: "Call, email or message Bashundhara City Shopping Complex." };
export default function Page() {
  return <ContactPage />;
}
