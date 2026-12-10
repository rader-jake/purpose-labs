import Link from "next/link";
import { formatMoney } from "@/lib/cart/money";
import type { OrderConfirmationData } from "@/lib/order/types";
import { TikTokPurchaseEvent } from "./TikTokPurchaseEvent";
import { AfflilatlyConversionEvent } from "./AfflilatlyConversionEvent";
import { decodeHtmlEntities } from "@/lib/utils";

export function OrderConfirmation({ data }: { data: OrderConfirmationData }) {
  const { shippingAddress } = data;

  return (
    <main className="mx-auto max-w-2xl px-6 py-20" style={{ fontFamily: "var(--pl-font-body)" }}>
      <TikTokPurchaseEvent data={data} />
      <AfflilatlyConversionEvent data={data} />
      <div className="mb-10 text-center">
        <p
          className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: "var(--pl-slate)" }}
        >
          Thank you
        </p>
        <h1
          className="mb-2 text-4xl"
          style={{ color: "var(--pl-navy)", fontFamily: "var(--pl-font-display)", fontWeight: 500 }}
        >
          Order confirmed
        </h1>
        <p className="text-sm" style={{ color: "var(--pl-text-secondary)" }}>
          Order #{data.orderNumber}
        </p>
      </div>

      <div className="mb-8 rounded-lg border p-6" style={{ borderColor: "var(--pl-border)" }}>
        <h2
          className="mb-4 text-lg"
          style={{ color: "var(--pl-navy)", fontFamily: "var(--pl-font-display)", fontWeight: 500 }}
        >
          Items
        </h2>
        <ul className="flex flex-col gap-3">
          {data.items.map((item) => (
            <li key={item.key} className="flex items-center justify-between text-sm">
              <span style={{ color: "var(--pl-slate)" }}>
                {decodeHtmlEntities(item.name)} × {item.quantity}
              </span>
              <span style={{ color: "var(--pl-navy)" }}>{formatMoney(item.totals.line_total)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-col gap-2 border-t pt-4 text-sm" style={{ borderColor: "var(--pl-border)" }}>
          <div className="flex items-center justify-between" style={{ color: "var(--pl-slate)" }}>
            <span>Subtotal</span>
            <span>{formatMoney(data.totals.total_items)}</span>
          </div>
          {data.fees.map((fee) => (
            <div key={fee.key} className="flex items-center justify-between" style={{ color: "var(--pl-slate)" }}>
              <span>{fee.name}</span>
              <span>{formatMoney(fee.totals.total)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between" style={{ color: "var(--pl-slate)" }}>
            <span>Shipping</span>
            <span>{formatMoney(data.totals.total_shipping)}</span>
          </div>
          {data.totals.tax_lines.map((tax) => (
            <div key={tax.name} className="flex items-center justify-between" style={{ color: "var(--pl-slate)" }}>
              <span>
                {tax.name} ({tax.rate})
              </span>
              <span>{formatMoney(tax.price)}</span>
            </div>
          ))}
          <div
            className="mt-2 flex items-center justify-between border-t pt-2 text-base font-medium"
            style={{ borderColor: "var(--pl-border)", color: "var(--pl-navy)" }}
          >
            <span>Total</span>
            <span>{formatMoney(data.totals.total_price)}</span>
          </div>
        </div>
      </div>

      {/* Cash App Payment Instructions */}
      <div
        className="mb-8 rounded-lg border-2 p-6"
        style={{ borderColor: "#00C244", background: "#f0fdf4" }}
      >
        <h2 className="mb-1 text-lg font-bold" style={{ color: "#111", fontFamily: "var(--pl-font-display)" }}>
          ⚠️ Complete your payment
        </h2>
        <p className="mb-4 text-sm" style={{ color: "#374151" }}>
          Your order <strong>will not ship</strong> until we receive your Cash App payment.
        </p>
        <div
          style={{
            background: "#fff",
            border: "1px solid #d1fae5",
            borderRadius: 8,
            padding: "14px 16px",
            marginBottom: 16,
            textAlign: "center",
          }}
        >
          <p style={{ margin: "0 0 4px", fontSize: 13, color: "#6b7280" }}>Send exactly</p>
          <p style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#00C244" }}>
            {formatMoney(data.totals.total_price)}
          </p>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#111" }}>
            to <span style={{ color: "#00C244" }}>$Purposelabs100</span> on Cash App
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#00C244", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>1</span>
            <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>Open Cash App → tap <strong>Pay</strong> → search <strong>$Purposelabs100</strong></p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#00C244", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>2</span>
            <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>Enter amount: <strong>{formatMoney(data.totals.total_price)}</strong></p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#00C244", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>3</span>
            <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>
              In the <strong>Note</strong> field, type: <strong>ORDER #{data.orderNumber}</strong> — nothing else
            </p>
          </div>
        </div>
        <a
          href={`https://cash.app/$Purposelabs100`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            marginTop: 16,
            background: "#00C244",
            color: "#fff",
            borderRadius: 8,
            padding: "13px",
            textAlign: "center",
            fontWeight: 800,
            fontSize: 14,
            textDecoration: "none",
            letterSpacing: "0.03em",
          }}
        >
          Open Cash App →
        </a>
      </div>

      <div className="mb-8 rounded-lg border p-6" style={{ borderColor: "var(--pl-border)" }}>
        <h2
          className="mb-3 text-lg"
          style={{ color: "var(--pl-navy)", fontFamily: "var(--pl-font-display)", fontWeight: 500 }}
        >
          Shipping to
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "var(--pl-text-secondary)" }}>
          {shippingAddress.first_name} {shippingAddress.last_name}
          <br />
          {shippingAddress.address_1}
          {shippingAddress.address_2 ? `, ${shippingAddress.address_2}` : ""}
          <br />
          {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postcode}
        </p>
      </div>

      <p className="mb-8 text-xs" style={{ color: "var(--pl-muted)" }}>
        {data.status === "mock-pending"
          ? `Paid via ${data.paymentMethodLabel}. This confirmation is from the payment stub, not a real order — no charge was made and nothing was submitted to WooCommerce as a completed order.`
          : `Paid via ${data.paymentMethodLabel}.`}
      </p>

      <div className="text-center">
        <Link
          href="/"
          className="inline-block rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em]"
          style={{ backgroundColor: "var(--pl-navy)", color: "var(--pl-ivory)" }}
        >
          Back to shop
        </Link>
      </div>
    </main>
  );
}
