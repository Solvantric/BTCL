import { Suspense } from "react";
import { TenantsPage } from "@/components/dash/pages/Tenants";

export default function Page() {
  return (
    <Suspense>
      <TenantsPage />
    </Suspense>
  );
}
