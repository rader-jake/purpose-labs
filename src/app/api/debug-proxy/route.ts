import { NextResponse } from "next/server";
export async function GET() {
  const targetUrl = "https://joshuar120.sg-host.com/wp-json/pl/v1/store/cart";
  try {
    const res = await fetch(targetUrl, { cache: "no-store" });
    const contentType = res.headers.get("content-type") ?? "";
    const body = await res.text();
    return NextResponse.json({ status: res.status, contentType, bodyPreview: body.slice(0, 200), ok: res.ok });
  } catch (e: unknown) {
    const err = e as { cause?: { code?: string }; message?: string };
    return NextResponse.json({ error: String(e), causeCode: err?.cause?.code });
  }
}
