import { NextResponse } from "next/server";
export async function GET() {
  const proxyUrl = process.env.WC_PROXY_URL;
  const proxySecret = process.env.WC_PROXY_SECRET;
  if (!proxyUrl) return NextResponse.json({ error: "WC_PROXY_URL not set" });
  try {
    const res = await fetch(`${proxyUrl}/wp-json/wc/store/v1/cart`, {
      headers: {
        "Content-Type": "application/json",
        ...(proxySecret ? { "x-proxy-secret": proxySecret } : {}),
      },
      cache: "no-store",
    });
    const contentType = res.headers.get("content-type") ?? "";
    const body = await res.text();
    return NextResponse.json({
      status: res.status,
      contentType,
      bodyPreview: body.slice(0, 400),
      isJson: contentType.includes("application/json"),
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) });
  }
}
