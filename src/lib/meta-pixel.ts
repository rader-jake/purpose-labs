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
  currency?: string;
  value?: number;
  content_ids?: string[];
  content_name?: string;
  content_type?: string;
  num_items?: number;
  order_id?: string;
  search_string?: string;
}

/** Fire a Meta CAPI event via our server-side proxy route. */
export async function trackMetaEvent(props: MetaClientEventProps): Promise<void> {
  try {
    const event_id = props.event_id ?? `${props.event}-${uuidv4()}`;
    const page_url =
      props.page_url ?? (typeof window !== "undefined" ? window.location.href : undefined);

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
      }),
    });
  } catch (err) {
    console.error("[Meta CAPI] Client track failed:", err);
  }
}
