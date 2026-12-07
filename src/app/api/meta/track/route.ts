import { NextRequest, NextResponse } from "next/server";
import { sendMetaEvent, MetaEventName } from "@/lib/meta-capi";

const ALLOWED_EVENTS = new Set<MetaEventName>([
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
  "Search",
  "Lead",
  "CompleteRegistration",
]);

export async function POST(req: NextRequest) {
  let body: {
    event?: string;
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
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { event } = body;

  if (!event || !ALLOWED_EVENTS.has(event as MetaEventName)) {
    return NextResponse.json({ error: "Invalid or missing event" }, { status: 400 });
  }

  // Enrich with server-side context
  const ipAddress =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    undefined;
  const userAgent = req.headers.get("user-agent") || undefined;

  await sendMetaEvent({
    eventName: event as MetaEventName,
    eventId: body.event_id,
    ipAddress,
    userAgent,
    pageUrl: body.page_url,
    email: body.email,
    phone: body.phone,
    fbp: body.fbp,
    fbc: body.fbc,
    currency: body.currency,
    value: body.value,
    contentIds: body.content_ids,
    contentName: body.content_name,
    contentType: body.content_type,
    numItems: body.num_items,
    orderId: body.order_id,
    searchString: body.search_string,
  });

  return NextResponse.json({ success: true, event });
}
