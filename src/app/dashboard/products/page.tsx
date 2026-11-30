import { Suspense } from "react";
import { ProductsPage } from "@/components/dash/pages/Products";

export default function Page() {
  return (
    <Suspense>
      <ProductsPage />
    </Suspense>
  );
}
