"use client";

export type AttributionData = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  fbclid?: string;
  landing_path?: string;
};

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export const TRACKING_IDS = {
  gtmId: process.env.NEXT_PUBLIC_GTM_ID ?? "",
  gaId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "",
  googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "",
  googleAdsLeadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL ?? "",
  googleAdsPurchaseLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL ?? "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID ?? "",
} as const;

const ATTRIB_STORAGE_KEY = "sd_attribution";
const ATTRIB_KEYS: (keyof AttributionData)[] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
];

function createEventId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function captureAttributionParams(): void {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const existing = getAttributionParams();
    const next: AttributionData = { ...existing };
    let updated = false;

    for (const key of ATTRIB_KEYS) {
      const value = params.get(key);
      if (value) {
        next[key] = value;
        updated = true;
      }
    }

    if (!next.landing_path) {
      next.landing_path = window.location.pathname;
      updated = true;
    }

    if (updated) {
      const serialized = JSON.stringify(next);
      window.sessionStorage.setItem(ATTRIB_STORAGE_KEY, serialized);
      document.cookie = `${ATTRIB_STORAGE_KEY}=${encodeURIComponent(serialized)}; path=/; max-age=2592000; SameSite=Lax`;
    }
  } catch {
    // Ignore storage quota or cookie restrictions
  }
}

export function getAttributionParams(): AttributionData {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIB_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AttributionData;
  } catch {
    // Ignore parse error
  }
  return {};
}

function pushDataLayer(event: string, payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...payload, ...getAttributionParams() });
}

function fireGtagEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", eventName, params);
}

function fireMetaPixel(
  method: "track" | "trackCustom",
  eventName: string,
  params?: Record<string, unknown>,
  eventId?: string,
) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  if (eventId) {
    window.fbq(method, eventName, params ?? {}, { eventID: eventId });
  } else {
    window.fbq(method, eventName, params ?? {});
  }
}

async function sendMetaCapi(body: {
  eventName: "Lead" | "Purchase" | "Contact";
  eventId: string;
  eventSourceUrl?: string;
  value?: number;
  currency?: string;
  phone?: string;
  email?: string;
  customData?: Record<string, unknown>;
}) {
  if (!TRACKING_IDS.metaPixelId) return;
  try {
    await fetch("/api/meta-capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {
    // Best-effort server conversion forwarding
  }
}

export function trackPageView(url: string): void {
  pushDataLayer("page_view", { page_path: url });
  if (TRACKING_IDS.gaId && typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("config", TRACKING_IDS.gaId, { page_path: url });
  }
  fireMetaPixel("track", "PageView");
}

export function trackPhoneClick(location: string): void {
  const eventId = createEventId("call");
  pushDataLayer("click_call", { location, event_id: eventId });
  fireGtagEvent("click_call", { event_category: "engagement", location });
  fireMetaPixel("track", "Contact", { content_name: `phone_${location}` }, eventId);
}

export function trackWhatsAppClick(location: string): void {
  const eventId = createEventId("wa");
  pushDataLayer("click_whatsapp", { location, event_id: eventId });
  fireGtagEvent("click_whatsapp", { event_category: "engagement", location });
  fireMetaPixel("track", "Contact", { content_name: `whatsapp_${location}` }, eventId);
}

export function trackServiceAreaCheck(pincode: string, available: boolean): void {
  pushDataLayer("check_service_area", { pincode_prefix: pincode.slice(0, 3), available });
  fireGtagEvent("check_service_area", { available });
}

export function trackEstimateCalculated(serviceTitle: string, low: number, high: number): void {
  pushDataLayer("calculate_estimate", {
    service_name: serviceTitle,
    estimate_low: low,
    estimate_high: high,
    currency: "INR",
  });
  fireGtagEvent("view_item", {
    currency: "INR",
    value: Math.round((low + high) / 2),
    items: [{ item_name: serviceTitle }],
  });
  fireMetaPixel("track", "ViewContent", {
    content_name: serviceTitle,
    currency: "INR",
    value: Math.round((low + high) / 2),
  });
}

export function trackLeadCaptured(source: string, phone?: string): void {
  const eventId = createEventId("lead");
  pushDataLayer("generate_lead", { source, event_id: eventId });
  fireGtagEvent("generate_lead", { event_category: "lead", source });

  if (TRACKING_IDS.googleAdsId && TRACKING_IDS.googleAdsLeadLabel) {
    fireGtagEvent("conversion", {
      send_to: `${TRACKING_IDS.googleAdsId}/${TRACKING_IDS.googleAdsLeadLabel}`,
    });
  }

  fireMetaPixel("track", "Lead", { content_name: source }, eventId);
  void sendMetaCapi({
    eventName: "Lead",
    eventId,
    eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
    phone,
    customData: { source, ...getAttributionParams() },
  });
}

export function trackBookingSubmitted(details: {
  bookingCode?: string;
  city: string;
  serviceId?: string;
  phone?: string;
}): void {
  const eventId = createEventId("booking");
  pushDataLayer("submit_booking", {
    booking_code: details.bookingCode,
    city: details.city,
    service_id: details.serviceId,
    event_id: eventId,
  });
  fireGtagEvent("generate_lead", {
    event_category: "booking",
    city: details.city,
    service_id: details.serviceId,
  });

  if (TRACKING_IDS.googleAdsId && TRACKING_IDS.googleAdsLeadLabel) {
    fireGtagEvent("conversion", {
      send_to: `${TRACKING_IDS.googleAdsId}/${TRACKING_IDS.googleAdsLeadLabel}`,
    });
  }

  fireMetaPixel(
    "track",
    "Lead",
    {
      content_name: "inspection_booking",
      content_category: details.city,
    },
    eventId,
  );
  void sendMetaCapi({
    eventName: "Lead",
    eventId,
    eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
    phone: details.phone,
    customData: {
      booking_code: details.bookingCode,
      city: details.city,
      ...getAttributionParams(),
    },
  });
}

export function trackPurchaseCompleted(details: {
  invoiceNumber: string;
  amount: number;
  email?: string;
}): void {
  const eventId = createEventId("purchase");
  pushDataLayer("purchase", {
    transaction_id: details.invoiceNumber,
    value: details.amount,
    currency: "INR",
    event_id: eventId,
  });
  fireGtagEvent("purchase", {
    transaction_id: details.invoiceNumber,
    value: details.amount,
    currency: "INR",
  });

  if (TRACKING_IDS.googleAdsId && TRACKING_IDS.googleAdsPurchaseLabel) {
    fireGtagEvent("conversion", {
      send_to: `${TRACKING_IDS.googleAdsId}/${TRACKING_IDS.googleAdsPurchaseLabel}`,
      value: details.amount,
      currency: "INR",
      transaction_id: details.invoiceNumber,
    });
  }

  fireMetaPixel(
    "track",
    "Purchase",
    {
      value: details.amount,
      currency: "INR",
      content_ids: [details.invoiceNumber],
      content_type: "product",
    },
    eventId,
  );
  void sendMetaCapi({
    eventName: "Purchase",
    eventId,
    eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
    value: details.amount,
    currency: "INR",
    email: details.email,
    customData: {
      order_id: details.invoiceNumber,
      ...getAttributionParams(),
    },
  });
}
