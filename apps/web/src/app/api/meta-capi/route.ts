import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

function sha256(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export async function POST(req: NextRequest) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;

  if (!pixelId || !accessToken) {
    return NextResponse.json({ skipped: true }, { status: 200 });
  }

  const body = (await req.json().catch(() => null)) as {
    eventName?: string;
    eventId?: string;
    eventSourceUrl?: string;
    value?: number;
    currency?: string;
    phone?: string;
    email?: string;
    customData?: Record<string, unknown>;
  } | null;

  if (!body?.eventName || !body?.eventId) {
    return NextResponse.json({ error: "Missing eventName or eventId" }, { status: 400 });
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    undefined;
  const userAgent = req.headers.get("user-agent") || undefined;
  const fbp = req.cookies.get("_fbp")?.value;
  const fbc = req.cookies.get("_fbc")?.value;

  const userData: Record<string, unknown> = {
    client_ip_address: clientIp,
    client_user_agent: userAgent,
    fbp,
    fbc,
    country: [sha256("in")],
  };

  if (body.email) userData.em = [sha256(body.email)];
  if (body.phone) {
    const normalized = normalizePhone(body.phone);
    if (normalized) userData.ph = [sha256(normalized)];
  }

  const payload = {
    data: [
      {
        event_name: body.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: body.eventId,
        action_source: "website",
        event_source_url: body.eventSourceUrl,
        user_data: userData,
        custom_data: {
          ...(body.customData ?? {}),
          ...(typeof body.value === "number"
            ? { value: body.value, currency: body.currency ?? "INR" }
            : {}),
        },
      },
    ],
    ...(process.env.META_CAPI_TEST_EVENT_CODE
      ? { test_event_code: process.env.META_CAPI_TEST_EVENT_CODE }
      : {}),
  };

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );

  return NextResponse.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
}
