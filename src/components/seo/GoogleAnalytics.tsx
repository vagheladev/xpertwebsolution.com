"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { trackConversion } from "@/lib/seo-conversion-tracker";

interface GoogleAnalyticsProps {
  measurementId?: string;
}

export function GoogleAnalytics({ measurementId: initialId }: GoogleAnalyticsProps) {
  const [gaId, setGaId] = useState<string | null>(initialId || null);

  useEffect(() => {
    // If not passed as prop, resolve dynamically from API
    if (!initialId) {
      fetch("/api/seo/integrations/ga4")
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.config?.measurementId) {
            const mId = data.config.measurementId;
            if (mId.startsWith("G-") && !mId.includes("XXXX")) {
              setGaId(mId);
            }
          }
        })
        .catch(() => {});
    }
  }, [initialId]);

  useEffect(() => {
    // Global conversion intent listeners for WhatsApp and Phone calls
    const handleGlobalClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest("a");
      if (!target || !target.href) return;

      const href = target.href.toLowerCase();

      // WhatsApp conversion click
      if (href.includes("wa.me") || href.includes("whatsapp.com")) {
        trackConversion("whatsapp_click", {
          url: target.href,
          text: target.textContent?.trim() || "WhatsApp Link",
        });
      }

      // Direct phone call intent
      if (href.startsWith("tel:")) {
        trackConversion("contact_intent", {
          phone: target.href.replace("tel:", ""),
          text: target.textContent?.trim() || "Phone Link",
        });
      }
    };

    document.addEventListener("click", handleGlobalClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleGlobalClick, { capture: true });
    };
  }, []);

  if (!gaId || !gaId.startsWith("G-") || gaId.includes("XXXX")) {
    return null;
  }

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <Script
        id="google-analytics-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}', {
              page_path: window.location.pathname,
              send_page_view: true
            });
          `,
        }}
      />
    </>
  );
}
