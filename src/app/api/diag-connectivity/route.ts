import { NextResponse } from "next/server";
import * as https from "node:https";
export const dynamic = "force-dynamic";
const HTTP1_AGENT = new https.Agent({ ALPNProtocols: ["http/1.1"], keepAlive: true });
function fetchHttp1(url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }): Promise<Response> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const method = (init?.method ?? "GET").toUpperCase();
    const bodyData = init?.body ? Buffer.from(init.body, "utf8") : undefined;
    const reqHeaders: Record<string, string> = { ...(init?.headers ?? {}), ...(bodyData ? { "Content-Length": String(bodyData.length) } : {}) };
    const req = https.request({ hostname: parsed.hostname, path: parsed.pathname + parsed.search, method, agent: HTTP1_AGENT, headers: reqHeaders }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        const bodyText = Buffer.concat(chunks).toString("utf8");
        const responseHeaders = new Headers();
        for (const [k, v] of Object.entries(res.headers)) { if (v != null) responseHeaders.set(k, Array.isArray(v) ? v.join(", ") : String(v)); }
        resolve(new Response(bodyText, { status: res.statusCode ?? 500, headers: responseHeaders }));
      });
      res.on("error", reject);
    });
    req.on("error", (e) => { console.error("[diag] req error:", e.message); reject(e); });
    req.setTimeout(10000, () => { req.destroy(new Error("timeout")); });
    if (bodyData) req.write(bodyData);
    req.end();
  });
}
export async function GET() {
  try {
    console.log("[diag] Starting cart GET...");
    const r = await fetchHttp1("https://joshuar120.sg-host.com/wp-json/wc/store/v1/cart", {
      headers: { "User-Agent": "Mozilla/5.0 Test", "Content-Type": "application/json" },
    });
    console.log("[diag] cart status:", r.status);
    const cartToken = r.headers.get("Cart-Token");
    const nonce = r.headers.get("Nonce");
    const contentType = r.headers.get("content-type");
    const body = await r.text();
    console.log("[diag] cart body length:", body.length, "ct:", contentType);
    
    if (!r.ok) return NextResponse.json({ error: "getCart failed", status: r.status, body: body.slice(0,200) });
    
    console.log("[diag] Starting add-item POST...");
    const addR = await fetchHttp1("https://joshuar120.sg-host.com/wp-json/wc/store/v1/cart/add-item", {
      method: "POST",
      headers: {
        "User-Agent": "Mozilla/5.0 Test",
        "Content-Type": "application/json",
        ...(cartToken ? { "Cart-Token": cartToken } : {}),
        ...(nonce ? { "Nonce": nonce } : {}),
      },
      body: JSON.stringify({ id: 94, quantity: 1 }),
    });
    console.log("[diag] add-item status:", addR.status);
    const addCT = addR.headers.get("content-type");
    const addBody = await addR.text();
    console.log("[diag] add-item body length:", addBody.length, "ct:", addCT);
    
    return NextResponse.json({ addStatus: addR.status, addCT, addBodyPreview: addBody.slice(0,300) });
  } catch(e) { console.error("[diag] catch:", e); return NextResponse.json({ error: String(e) }); }
}
