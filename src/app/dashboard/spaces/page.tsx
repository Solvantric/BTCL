import { Suspense } from "react";
import { SpacesPage } from "@/components/dash/pages/Spaces";

export default function Page() {
  return (
    <Suspense>
      <SpacesPage />
    </Suspense>
  );
}
