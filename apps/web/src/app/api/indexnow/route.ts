import { NextRequest, NextResponse } from "next/server";
import { COMPANY } from "@/lib/company";

export async function POST(req: NextRequest) {
  const indexNowKey = process.env.INDEXNOW_KEY;
  const adminSecret = process.env.INDEXNOW_ADMIN_SECRET;

  if (!indexNowKey) {
    return NextResponse.json(
      { error: "INDEXNOW_KEY is not configured on the server." },
      { status: 501 },
    );
  }

  if (adminSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${adminSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const body = (await req.json().catch(() => null)) as { urls?: string[] } | null;
  const siteUrl = COMPANY.siteUrl.replace(/\/$/, "");
  const host = new URL(siteUrl).host;
  const urlList =
    body?.urls && body.urls.length > 0
      ? body.urls.map((u) => (u.startsWith("http") ? u : new URL(u, siteUrl).toString()))
      : [`${siteUrl}/`, `${siteUrl}/services`, `${siteUrl}/services/explore`, `${siteUrl}/book`, `${siteUrl}/projects`, `${siteUrl}/contact`];

  const payload = {
    host,
    key: indexNowKey,
    keyLocation: `${siteUrl}/${indexNowKey}.txt`,
    urlList,
  };

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  return NextResponse.json(
    {
      submitted: urlList.length,
      status: response.status,
      ok: response.ok,
    },
    { status: response.ok ? 200 : 502 },
  );
}
