import { Suspense } from "react";
import { BillingPage } from "@/components/dash/pages/Billing";

export default function Page() {
  return (
    <Suspense>
      <BillingPage />
    </Suspense>
  );
}
