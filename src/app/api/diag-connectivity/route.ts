import { NextResponse } from "next/server";
import * as https from "node:https";

export const dynamic = "force-dynamic";

function fetchHttp1(url: string): Promise<{ status: number; body: string; httpVersion?: string }> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const agent = new https.Agent({ ALPNProtocols: ["http/1.1"] });
    const req = https.request({
      hostname: parsed.hostname,
      path: parsed.pathname,
      method: "GET",
      agent,
      headers: { "User-Agent": "PurposeLabs-Test/1.0", "Content-Type": "application/json" },
    }, (res) => {
      let body = "";
      res.on("data", (c) => body += c);
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: body.slice(0, 300), httpVersion: res.httpVersion }));
      res.on("error", reject);
    });
    req.on("error", reject);
    req.setTimeout(10000, () => { req.destroy(new Error("timeout")); });
    req.end();
  });
}

export async function GET() {
  const results: Record<string, unknown> = {};
  
  try {
    const r = await fetchHttp1("https://joshuar120.sg-host.com/wp-json/pl/v1/store/cart");
    results.sgHost = { status: r.status, httpVersion: r.httpVersion, ok: r.status === 200 };
  } catch (e) {
    results.sgHost = { error: String(e) };
  }

  try {
    const r = await fetchHttp1("https://purposelabs.shop/wp-json/wc/store/v1/cart");
    results.shopDomain = { status: r.status, ok: r.status === 200 };
  } catch (e) {
    results.shopDomain = { error: String(e) };
  }

  return NextResponse.json(results);
}
