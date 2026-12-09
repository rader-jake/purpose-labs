import "server-only";
import * as https from "https";
import type { AddressInput } from "./types";

// Thin server-only client for WooCommerce's Store API (wp-json/wc/store/v1).
//
// This is NOT called directly from the browser. The Store API's CORS policy
// on purposelabs.shop is locked to a single allowed origin (the legacy
// ByteNFT payment gateway's domain) and does not reflect our frontend's
// origin, so a browser fetch straight to WooCommerce would be blocked. The
// Next.js Route Handlers under src/app/api/cart/* proxy through this module
// instead — server-to-server has no CORS restriction, and it lets us hold
// the session's Cart-Token/Nonce in our own domain's httpOnly cookies rather
// than exposing them to client JS.

export interface CartTokens {
  cartToken?: string;
  nonce?: string;
}

export class StoreApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "StoreApiError";
    this.status = status;
    this.body = body;
  }
}

// SiteGround's HTTP/2 implementation drops POST requests (and sometimes GETs)
// with PROTOCOL_ERROR. Forcing HTTP/1.1 via ALPNProtocols fixes all cart mutations.
// Confirmed root cause Dec 2026 — curl with --http1.1 succeeds; HTTP/2 fails.


// SiteGround WAF blocks the Chrome UA string from datacenter IPs (Vercel/AWS).
// Use a neutral server-side UA instead.
const REALISTIC_USER_AGENT = "PurposeLabs-Store/1.0";

function getStoreApiBase() {

  // This bypasses SiteGround WAF which blocks Vercel/AWS IPs on the external Store API.

  // internally, so it always works regardless of origin IP.
  return "https://joshuar120.sg-host.com/wp-json/wc/store/v1";
}

/**
 * HTTP/1.1-forced fetch wrapper using node:https directly.
 * Node's built-in fetch() uses undici which negotiates HTTP/2 by default —
 * SiteGround's server then drops POST requests with PROTOCOL_ERROR.
 * Using https.request() with ALPNProtocols: ["http/1.1"] forces HTTP/1.1
 * and all requests succeed.
 */
function fetchHttp1(
  url: string,
  init: { method?: string; headers?: Record<string, string>; body?: string | Buffer }
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const method = (init.method ?? "GET").toUpperCase();
    const bodyData = init.body
      ? typeof init.body === "string"
        ? Buffer.from(init.body, "utf8")
        : init.body
      : undefined;

    const reqHeaders: Record<string, string> = {
      ...(init.headers ?? {}),
      ...(bodyData ? { "Content-Length": String(bodyData.length) } : {}),
    };

    // Create a fresh agent per request to avoid Vercel serverless connection reuse issues.
    // ALPNProtocols: ["http/1.1"] forces HTTP/1.1 — SiteGround drops HTTP/2 POSTs.
    const agent = new https.Agent({ ALPNProtocols: ["http/1.1"] });

    const options: https.RequestOptions = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method,
      agent,
      headers: reqHeaders,
    };

    const req = https.request(options, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () => {
        const bodyText = Buffer.concat(chunks).toString("utf8");
        const responseHeaders = new Headers();
        for (const [k, v] of Object.entries(res.headers)) {
          if (v != null) {
            responseHeaders.set(k, Array.isArray(v) ? v.join(", ") : String(v));
          }
        }
        resolve(
          new Response(bodyText, {
            status: res.statusCode ?? 500,
            headers: responseHeaders,
          })
        );
      });
      res.on("error", reject);
    });

    req.on("error", reject);
    req.setTimeout(15000, () => {
      req.destroy(new Error("Store API request timed out after 15s"));
    });

    if (bodyData) req.write(bodyData);
    req.end();
  });
}

async function storeApiFetch(
  path: string,
  tokens: CartTokens,
  init: { method?: string; body?: string } = {}
): Promise<{ data: unknown; tokens: CartTokens }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": REALISTIC_USER_AGENT,
  };
  if (tokens.cartToken) headers["Cart-Token"] = tokens.cartToken;
  if (tokens.nonce) headers["Nonce"] = tokens.nonce;

  const targetUrl = `${getStoreApiBase()}${path}`;
  let response: Response;

  // Retry up to 3 times on network errors (ECONNRESET, ETIMEDOUT, etc.)
  const MAX_RETRIES = 3;
  let lastErr: unknown;
  let succeeded = false;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      const delay = Math.min(200 * Math.pow(2, attempt - 1), 2000);
      await new Promise((r) => setTimeout(r, delay));
      console.log(`[storeApiFetch] Retry attempt ${attempt}/${MAX_RETRIES} for ${targetUrl}`);
    }
    try {
      response = await fetchHttp1(targetUrl, { ...init, headers });
      succeeded = true;
      break;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[storeApiFetch] Network error on attempt ${attempt}: ${msg}`);
    }
  }

  if (!succeeded) {
    const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
    console.error("[storeApiFetch] All retries exhausted for", targetUrl);
    throw new StoreApiError(
      "The store is temporarily unreachable. Please try again in a moment.",
      502,
      { targetUrl, error: msg }
    );
  }

  const nextTokens: CartTokens = {
    cartToken: response!.headers.get("Cart-Token") ?? tokens.cartToken,
    nonce: response!.headers.get("Nonce") ?? tokens.nonce,
  };

  const contentType = response!.headers.get("content-type") ?? "";
  const rawBody = await response!.text();

  console.log("[storeApiFetch]", {
    targetUrl,
    status: response!.status,
    contentType,
    bodyPreview: rawBody.slice(0, 200),
  });

  if (!contentType.includes("application/json")) {
    console.error(
      `[storeApiFetch] Non-JSON response — status=${response!.status} url=${targetUrl} contentType="${contentType}" body=${JSON.stringify(rawBody.slice(0, 300))}`
    );
    throw new StoreApiError(
      "The store's checkout service returned an unexpected response. Please try again in a moment.",
      response!.status || 502,
      { targetUrl, contentType, bodyPreview: rawBody.slice(0, 300) }
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(rawBody);
  } catch (parseError) {
    console.error(
      `[storeApiFetch] JSON parse failed — status=${response!.status} url=${targetUrl} body=${JSON.stringify(rawBody.slice(0, 300))}`,
      parseError
    );
    throw new StoreApiError(
      "The store's checkout service returned an invalid response. Please try again in a moment.",
      response!.status || 502,
      { targetUrl, bodyPreview: rawBody.slice(0, 300) }
    );
  }

  if (!response!.ok) {
    const message =
      typeof (data as { message?: unknown } | null)?.message === "string"
        ? (data as { message: string }).message
        : "Store API error";
    throw new StoreApiError(message, response!.status, data);
  }

  return { data, tokens: nextTokens };
}

/**
 * Fetching the cart with no tokens starts a fresh anonymous session and
 * returns a new Cart-Token/Nonce pair — this doubles as session bootstrap.
 */
export function getCart(tokens: CartTokens) {
  return storeApiFetch("/cart", tokens, { method: "GET" });
}

/**
 * Mutating endpoints require a valid Nonce. Callers must ensure `tokens`
 * came from a prior getCart()/mutation response, not passed in empty.
 */
export function addCartItem(tokens: CartTokens, id: number, quantity: number, itemData?: Record<string, string>) {
  return storeApiFetch("/cart/add-item", tokens, {
    method: "POST",
    body: JSON.stringify({ id, quantity, ...(itemData ? { item_data: itemData } : {}) }),
  });
}

export function updateCartItem(tokens: CartTokens, key: string, quantity: number) {
  return storeApiFetch("/cart/update-item", tokens, {
    method: "POST",
    body: JSON.stringify({ key, quantity }),
  });
}

export function removeCartItem(tokens: CartTokens, key: string) {
  return storeApiFetch("/cart/remove-item", tokens, {
    method: "POST",
    body: JSON.stringify({ key }),
  });
}

/**
 * Updates the cart's customer/shipping address.
 */
export function updateCustomer(
  tokens: CartTokens,
  addresses: { shipping_address: AddressInput; billing_address: AddressInput }
) {
  return storeApiFetch("/cart/update-customer", tokens, {
    method: "POST",
    body: JSON.stringify(addresses),
  });
}

export function applyCoupon(tokens: CartTokens, code: string) {
  return storeApiFetch("/cart/apply-coupon", tokens, {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export function removeCoupon(tokens: CartTokens, code: string) {
  return storeApiFetch("/cart/remove-coupon", tokens, {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

/**
 * Submits the actual order + payment.
 */
export function submitCheckout(
  tokens: CartTokens,
  payload: {
    billing_address: AddressInput;
    shipping_address: AddressInput;
    payment_method: string;
    payment_data?: Array<{ key: string; value: string }>;
    extensions?: Record<string, unknown>;
  }
) {
  return storeApiFetch("/checkout", tokens, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
