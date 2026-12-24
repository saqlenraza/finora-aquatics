"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/* Polls a refresh every 8s so the tracking timeline updates "live". */
export default function AutoRefresh({ seconds = 8 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}
