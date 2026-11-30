import { Suspense } from "react";
import { OrdersPage } from "@/components/dash/pages/Orders";

export default function Page() {
  return (
    <Suspense>
      <OrdersPage />
    </Suspense>
  );
}
