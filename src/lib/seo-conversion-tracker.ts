"use client";

// =========================================================================
// CLIENT-SIDE CONVERSION TRACKER (PHASE 3 MODULE 1)
// Dispatches structured conversion events (leads, quote inquiries, demo requests,
// WhatsApp clicks) to /api/seo/conversion-events and Google Tag (gtag.js).
// =========================================================================

export function trackConversion(eventName: string, payload?: Record<string, any>) {
  if (typeof window === "undefined") return;

  const urlParams = new URLSearchParams(window.location.search);
  const utmSource = urlParams.get("utm_source");
  const utmMedium = urlParams.get("utm_medium");
  const utmCampaign = urlParams.get("utm_campaign");

  let sessionId = sessionStorage.getItem("xws_seo_session");
  if (!sessionId) {
    sessionId = "sess_" + Math.random().toString(36).substring(2, 12);
    sessionStorage.setItem("xws_seo_session", sessionId);
  }

  const referrer = typeof document !== "undefined" ? document.referrer : "";
  let trafficSource = "direct";
  if (utmSource) {
    trafficSource = "campaign";
  } else if (referrer.includes("google.") || referrer.includes("bing.") || referrer.includes("yahoo.")) {
    trafficSource = "organic";
  } else if (referrer) {
    trafficSource = "referral";
  }

  const eventData = {
    eventName,
    pagePath: window.location.pathname,
    trafficSource,
    utmSource,
    utmMedium,
    utmCampaign,
    sessionId,
    payload: {
      ...payload,
      referrer: referrer || null,
      screenWidth: window.innerWidth,
      timestamp: new Date().toISOString(),
    },
  };

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(eventData)], { type: "application/json" });
      navigator.sendBeacon("/api/seo/conversion-events", blob);
    } else {
      fetch("/api/seo/conversion-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventData),
        keepalive: true,
      }).catch(() => {});
    }
  } catch (err) {
    // Non-blocking telemetry
  }

  // Also notify window.gtag if Google Analytics tag is active
  if (typeof (window as any).gtag === "function") {
    try {
      (window as any).gtag("event", eventName, payload || {});
    } catch (gtagErr) {}
  }
}
