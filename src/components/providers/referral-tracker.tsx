"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams, usePathname } from "next/navigation";

function ReferralTrackerContent() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    // Detect query parameters (utm_id, promo, or ref)
    const codeParam = searchParams.get("utm_id") || searchParams.get("promo") || searchParams.get("ref");

    if (codeParam) {
      // Split by '-' in case a random suffix is added (e.g. satish50-a4b1 -> satish50)
      const code = codeParam.split("-")[0].trim().toUpperCase();

      if (code) {
        // Run click tracking in the background
        fetch("/api/public/referral/track-click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code })
        })
        .then((res) => {
          if (!res.ok) {
            console.warn("Referral click tracking failed for code:", code);
          }
        })
        .catch((err) => {
          console.error("Error tracking referral click:", err);
        });
      }

      // Clear the query parameters from the browser URL bar immediately
      const newParams = new URLSearchParams(searchParams.toString());
      newParams.delete("utm_id");
      newParams.delete("promo");
      newParams.delete("ref");

      const queryString = newParams.toString();
      const cleanUrl = queryString ? `${pathname}?${queryString}` : pathname;

      // Update browser URL without reloading the page
      window.history.replaceState(null, "", cleanUrl);
    }
  }, [searchParams, pathname]);

  return null;
}

export default function ReferralTracker() {
  return (
    <Suspense fallback={null}>
      <ReferralTrackerContent />
    </Suspense>
  );
}
