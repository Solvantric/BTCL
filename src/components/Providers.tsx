"use client";
import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster, toast } from "sonner";
import { MotionConfig } from "framer-motion";
import { useHydrate } from "@/lib/db";

export function Providers({ children }: { children: React.ReactNode }) {
  useHydrate();
  useEffect(() => {
    const onFull = () => toast.error("Browser storage is full — try smaller photos or reset the demo data.");
    window.addEventListener("btcl:storage-full", onFull);
    return () => window.removeEventListener("btcl:storage-full", onFull);
  }, []);
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <MotionConfig reducedMotion="user">
        {children}
        <Toaster position="bottom-right" richColors closeButton toastOptions={{ style: { fontFamily: "var(--font-sans)" } }} />
      </MotionConfig>
    </ThemeProvider>
  );
}
