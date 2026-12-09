/**
 * Meta CAPI — client-side helper
 * Sends events to our /api/meta/track route which proxies to Meta CAPI server-side.
 */

import { v4 as uuidv4 } from "uuid";

export type MetaClientEventName =
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Search";

export interface MetaClientEventProps {
  event: MetaClientEventName;
  event_id?: string;
  page_url?: string;
  email?: string;
  phone?: string;
  fbp?: string;
  fbc?: string;
  currency?: string;
  value?: number;
  content_ids?: string[];
  content_name?: string;
  content_type?: string;
  num_items?: number;
  order_id?: string;
  search_string?: string;
}

/** Read a cookie by name from document.cookie (client-side only). */
function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * Resolve fbc from cookie or construct it from fbclid URL param.
 * fbc format: fb.{subdomain_index}.{creation_time_ms}.{fbclid}
 * This ensures 100% fbc coverage for Meta ad clicks per Meta's spec.
 */
function resolveFbc(): string | undefined {
  if (typeof window === "undefined") return undefined;

  // 1. Use existing _fbc cookie if present
  const cookieVal = getCookie("_fbc");
  if (cookieVal) return cookieVal;

  // 2. Construct fbc from fbclid URL param
  const params = new URLSearchParams(window.location.search);
  const fbclid = params.get("fbclid");
  if (!fbclid) return undefined;

  const fbc = `fb.1.${Date.now()}.${fbclid}`;

  // 3. Persist as _fbc cookie for the session (90-day expiry per Meta spec)
  const expires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `_fbc=${encodeURIComponent(fbc)};expires=${expires};path=/;SameSite=Lax`;

  return fbc;
}

/** Fire a Meta CAPI event via our server-side proxy route. */
export async function trackMetaEvent(props: MetaClientEventProps): Promise<void> {
  try {
    const event_id = props.event_id ?? `${props.event}-${uuidv4()}`;
    const page_url =
      props.page_url ?? (typeof window !== "undefined" ? window.location.href : undefined);

    // Auto-read Meta's browser cookies for attribution
    const fbp = props.fbp ?? getCookie("_fbp");
    // resolveFbc() checks cookie first, then constructs from fbclid URL param
    const fbc = props.fbc ?? resolveFbc();

    // Also fire browser pixel for deduplication (if fbq is available)
    if (typeof window !== "undefined") {
      const fbq = (window as unknown as Record<string, unknown>).fbq as
        | ((action: string, event: string, props?: Record<string, unknown>, options?: Record<string, unknown>) => void)
        | undefined;

      if (fbq) {
        const browserProps: Record<string, unknown> = {};
        if (props.value !== undefined) browserProps.value = props.value;
        if (props.currency) browserProps.currency = props.currency;
        if (props.content_ids) browserProps.content_ids = props.content_ids;
        if (props.content_name) browserProps.content_name = props.content_name;
        if (props.content_type) browserProps.content_type = props.content_type;
        if (props.num_items !== undefined) browserProps.num_items = props.num_items;
        if (props.order_id) browserProps.order_id = props.order_id;
        if (props.search_string) browserProps.search_string = props.search_string;

        fbq("track", props.event, browserProps, { eventID: event_id });
      }
    }

    // Fire server-side CAPI
    await fetch("/api/meta/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...props,
        event_id,
        page_url,
        fbp,
        fbc,
      }),
    });
  } catch (err) {
    console.error("[Meta CAPI] Client track failed:", err);
  }
}
