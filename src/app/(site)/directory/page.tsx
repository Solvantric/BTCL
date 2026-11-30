import { Suspense } from "react";
import type { Metadata } from "next";
import { Directory } from "@/components/floor/Directory";

export const metadata: Metadata = { title: "Floor Map & Store Directory", description: "Find any shop in Bashundhara City, level by level, with walking directions." };
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Directory />
    </Suspense>
  );
}
