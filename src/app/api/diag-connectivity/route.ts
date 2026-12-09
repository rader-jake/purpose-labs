import { NextResponse } from "next/server";
import * as https from "node:https";

export const dynamic = "force-dynamic";

const HTTP1_AGENT = new https.Agent({ ALPNProtocols: ["http/1.1"], keepAlive: true });

function fetchHttp1(url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }): Promise<Response> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const method = (init?.method ?? "GET").toUpperCase();
    const bodyData = init?.body ? Buffer.from(init.body, "utf8") : undefined;
    const reqHeaders: Record<string, string> = {
      ...(init?.headers ?? {}),
      ...(bodyData ? { "Content-Length": String(bodyData.length) } : {}),
    };
    const req = https.request({
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method,
      agent: HTTP1_AGENT,
      headers: reqHeaders,
    }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        const bodyText = Buffer.concat(chunks).toString("utf8");
        const responseHeaders = new Headers();
        for (const [k, v] of Object.entries(res.headers)) {
          if (v != null) responseHeaders.set(k, Array.isArray(v) ? v.join(", ") : String(v));
        }
        resolve(new Response(bodyText, { status: res.statusCode ?? 500, headers: responseHeaders }));
      });
      res.on("error", reject);
    });
    req.on("error", reject);
    req.setTimeout(10000, () => { req.destroy(new Error("timeout")); });
    if (bodyData) req.write(bodyData);
    req.end();
  });
}

export async function GET() {
  try {
    // Step 1: GET cart to get tokens
    const cartRes = await fetchHttp1("https://joshuar120.sg-host.com/wp-json/pl/v1/store/cart", {
      method: "GET",
      headers: { "User-Agent": "PurposeLabs/1.0", "Content-Type": "application/json" },
    });
    
    const cartToken = cartRes.headers.get("Cart-Token");
    const nonce = cartRes.headers.get("Nonce");
    const cartBody = await cartRes.text();
    
    if (!cartRes.ok) {
      return NextResponse.json({ step: "getCart", status: cartRes.status, body: cartBody.slice(0,200) });
    }
    
    // Step 2: POST add-item
    const addRes = await fetchHttp1("https://joshuar120.sg-host.com/wp-json/pl/v1/store/cart/add-item", {
      method: "POST",
      headers: {
        "User-Agent": "PurposeLabs/1.0",
        "Content-Type": "application/json",
        ...(cartToken ? { "Cart-Token": cartToken } : {}),
        ...(nonce ? { "Nonce": nonce } : {}),
      },
      body: JSON.stringify({ id: 94, quantity: 1 }),
    });
    
    const addBody = await addRes.text();
    return NextResponse.json({ 
      step: "addItem",
      cartStatus: cartRes.status,
      hasCartToken: !!cartToken,
      hasNonce: !!nonce,
      addStatus: addRes.status,
      addBodyPreview: addBody.slice(0, 300),
      addContentType: addRes.headers.get("content-type"),
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) });
  }
}
