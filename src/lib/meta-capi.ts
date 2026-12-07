/**
 * Meta Conversions API (CAPI) — server-side integration
 * Pixel: 1289706786599978
 */

const PIXEL_ID = "1289706786599978";
const ACCESS_TOKEN = process.env.META_CAPI_ACCESS_TOKEN;
const API_URL = `https://graph.facebook.com/v18.0/${PIXEL_ID}/events`;

export type MetaEventName =
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Search"
  | "Lead"
  | "CompleteRegistration";

export interface MetaEventProps {
  eventName: MetaEventName;
  eventId?: string; // for deduplication with browser pixel
  ipAddress?: string;
  userAgent?: string; // NOT hashed
  pageUrl?: string;
  email?: string;
  phone?: string;
  fbp?: string; // _fbp cookie — Facebook browser ID
  fbc?: string; // _fbc cookie — Facebook click ID
  currency?: string;
  value?: number;
  contentIds?: string[];
  contentName?: string;
  contentType?: string;
  numItems?: number;
  orderId?: string;
  searchString?: string;
}

function hashSHA256(value: string): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const crypto = require("crypto");
  return crypto.createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export async function sendMetaEvent(props: MetaEventProps): Promise<void> {
  if (!ACCESS_TOKEN) {
    console.warn("[Meta CAPI] Missing META_CAPI_ACCESS_TOKEN");
    return;
  }

  const {
    eventName,
    eventId,
    ipAddress,
    userAgent,
    pageUrl,
    email,
    phone,
    fbp,
    fbc,
    currency = "USD",
    value,
    contentIds,
    contentName,
    contentType = "product",
    numItems,
    orderId,
    searchString,
  } = props;

  const userData: Record<string, string> = {};
  if (email) userData.em = hashSHA256(email);
  if (phone) userData.ph = hashSHA256(phone.replace(/\D/g, ""));
  if (ipAddress) userData.client_ip_address = ipAddress;
  if (userAgent) userData.client_user_agent = userAgent; // NOT hashed per Meta spec
  if (fbp) userData.fbp = fbp; // NOT hashed per Meta spec
  if (fbc) userData.fbc = fbc; // NOT hashed per Meta spec

  const customData: Record<string, unknown> = { currency };
  if (value !== undefined) customData.value = value;
  if (contentIds?.length) customData.content_ids = contentIds;
  if (contentName) customData.content_name = contentName;
  if (contentType) customData.content_type = contentType;
  if (numItems !== undefined) customData.num_items = numItems;
  if (orderId) customData.order_id = orderId;
  if (searchString) customData.search_string = searchString;

  const eventData: Record<string, unknown> = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    action_source: "website",
    event_id: eventId ?? `${eventName}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    user_data: userData,
    custom_data: customData,
  };

  if (pageUrl) eventData.event_source_url = pageUrl;

  const payload = {
    data: [eventData],
  };

  try {
    const res = await fetch(`${API_URL}?access_token=${ACCESS_TOKEN}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("[Meta CAPI] API error:", res.status, text);
    } else {
      const json = await res.json();
      console.log("[Meta CAPI] Success:", eventName, json);
    }
  } catch (err) {
    console.error("[Meta CAPI] Fetch failed:", err);
  }
}
