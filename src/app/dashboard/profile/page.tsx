import { Suspense } from "react";
import { ProfilePage } from "@/components/dash/pages/Profile";

export default function Page() {
  return (
    <Suspense>
      <ProfilePage />
    </Suspense>
  );
}
