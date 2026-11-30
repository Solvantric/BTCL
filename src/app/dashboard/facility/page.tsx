import { Suspense } from "react";
import { FacilityPage } from "@/components/dash/pages/Facility";

export default function Page() {
  return (
    <Suspense>
      <FacilityPage />
    </Suspense>
  );
}
