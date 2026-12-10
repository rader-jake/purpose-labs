"use client";

import { useState, useRef } from "react";
import type { PaymentError, PaymentResult } from "@/lib/payment/types";

interface CashAppPaymentStepProps {
  amountCents: number;
  email: string;
  billingAddress: {
    first_name: string;
    last_name: string;
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
    phone: string;
    email?: string;
  };
  shippingAddress: {
    first_name: string;
    last_name: string;
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
    phone: string;
  };
  isAddressValid: boolean;
  onSuccess: (result: PaymentResult) => void;
  onError: (error: PaymentError) => void;
  onAttemptSubmit?: () => void;
}

export function CashAppPaymentStep({
  amountCents,
  email,
  billingAddress,
  shippingAddress,
  isAddressValid,
  onSuccess,
  onError,
  onAttemptSubmit,
}: CashAppPaymentStepProps) {
  const [loading, setLoading] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [ageError, setAgeError] = useState(false);
  const submittedRef = useRef(false);

  const totalDollars = (amountCents / 100).toFixed(2);

  async function handlePlaceOrder() {
    if (!isAddressValid) {
      onAttemptSubmit?.();
      return;
    }
    if (!ageConfirmed) {
      setAgeError(true);
      return;
    }
    // Prevent double-submit
    if (submittedRef.current) return;
    submittedRef.current = true;

    setLoading(true);
    try {
      // Submit order to WooCommerce via store API with COD payment method
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billing_address: { ...billingAddress, email: email || billingAddress.email },
          shipping_address: shippingAddress,
          payment_method: "cod",
          payment_data: [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        submittedRef.current = false;
        onError({ message: data?.message || "Failed to place order. Please try again." });
        return;
      }

      const orderId = String(data?.order_id ?? data?.id ?? `cashapp_${Date.now()}`);

      onSuccess({
        transactionId: orderId,
        walletAddress: undefined,
      });
    } catch (err) {
      submittedRef.current = false;
      onError({ message: err instanceof Error ? err.message : "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Cash App Instructions Card */}
      <div
        style={{
          border: "2px solid #00C244",
          borderRadius: 12,
          padding: "20px",
          background: "#f0fdf4",
          textAlign: "center",
        }}
      >
        {/* Cash App Logo / Icon */}
        <div style={{ marginBottom: 12 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#00C244",
              marginBottom: 8,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M17.1 8.3c-.3-.1-.6-.1-.9 0-.3.1-.5.3-.6.6l-.3 1c-.8-.2-1.6-.2-2.4 0l-.3-1c-.1-.3-.3-.5-.6-.6-.3-.1-.6-.1-.9 0-.3.1-.5.3-.6.6l-.2.7C9.1 10.2 8 11.5 8 13c0 2.2 1.8 4 4 4s4-1.8 4-4c0-1.5-1.1-2.8-2.3-3.4l-.2-.7c-.1-.3-.3-.5-.4-.6zM12 15.5c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5z"/>
              <path d="M21 6.5C19.3 4.8 17 3.9 14.5 4L14 2.5c-.1-.3-.4-.5-.7-.5h-2.6c-.3 0-.6.2-.7.5L9.5 4C7 3.9 4.7 4.8 3 6.5 1.3 8.2.4 10.5.5 13c.1 2.5 1.2 4.7 3 6.3 1.8 1.6 4.1 2.5 6.5 2.6h4c2.4-.1 4.7-1 6.5-2.6 1.8-1.6 2.9-3.8 3-6.3.1-2.5-.8-4.8-2.5-6.5zM12 20c-3.9 0-7-3.1-7-7s3.1-7 7-7 7 3.1 7 7-3.1 7-7 7z"/>
            </svg>
          </div>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#111", fontFamily: "Inter, sans-serif" }}>
            Pay with Cash App
          </p>
        </div>

        {/* Amount */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #d1fae5",
            borderRadius: 8,
            padding: "12px 16px",
            marginBottom: 16,
          }}
        >
          <p style={{ margin: "0 0 4px", fontSize: 13, color: "#6b7280" }}>Send exactly</p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#00C244", fontFamily: "Inter, sans-serif" }}>
            ${totalDollars}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: 15, fontWeight: 700, color: "#111" }}>
            to <span style={{ color: "#00C244" }}>$Purposelabs100</span>
          </p>
        </div>

        {/* Steps */}
        <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#00C244", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>1</div>
            <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>Click <strong>Place Order</strong> below — you'll receive your order number</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#00C244", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>2</div>
            <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>Open Cash App, tap <strong>Pay</strong>, search <strong>$Purposelabs100</strong>, enter <strong>${totalDollars}</strong></p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#00C244", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>3</div>
            <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>In the <strong>Note</strong> field, enter your <strong>order number only</strong> (e.g. <em>ORDER #1234</em>) — nothing else</p>
          </div>
        </div>

        {/* Warning */}
        <div style={{ marginTop: 12, padding: "10px 14px", background: "#fff3cd", borderRadius: 8, border: "1px solid #ffc107" }}>
          <p style={{ margin: 0, fontSize: 12, color: "#856404", fontWeight: 600 }}>
            ⚠️ Orders are only shipped once Cash App payment is received and confirmed. Do not include product names in the note — order number only.
          </p>
        </div>
      </div>

      {/* Age confirmation */}
      <label
        style={{
          display: "flex",
          gap: 10,
          alignItems: "flex-start",
          cursor: "pointer",
          padding: "12px 14px",
          borderRadius: 8,
          border: `1.5px solid ${ageError ? "#ef4444" : "#e5e7eb"}`,
          background: ageError ? "#fef2f2" : "#f9fafb",
        }}
      >
        <input
          type="checkbox"
          checked={ageConfirmed}
          onChange={(e) => {
            setAgeConfirmed(e.target.checked);
            if (e.target.checked) setAgeError(false);
          }}
          style={{ marginTop: 2, flexShrink: 0, accentColor: "#1B2A4A" }}
        />
        <span style={{ fontSize: 12, color: "#374151", lineHeight: 1.5 }}>
          I confirm I am <strong>21+</strong> and a qualified researcher purchasing for <strong>in vitro / laboratory research</strong> only. I agree to the <a href="/legal/terms" style={{ color: "#1B2A4A" }}>Terms of Service</a>.
        </span>
      </label>
      {ageError && <p style={{ fontSize: 12, color: "#ef4444", margin: "-12px 0 0" }}>Please confirm you are 21+ to continue.</p>}

      {/* Place Order button */}
      <button
        onClick={handlePlaceOrder}
        disabled={loading}
        style={{
          width: "100%",
          background: loading ? "#9ca3af" : "#00C244",
          color: "#fff",
          border: "none",
          borderRadius: 10,
          padding: "16px",
          fontSize: 15,
          fontWeight: 800,
          cursor: loading ? "not-allowed" : "pointer",
          letterSpacing: "0.04em",
          transition: "background 0.2s",
          fontFamily: "Inter, sans-serif",
        }}
      >
        {loading ? "Placing Order…" : "Place Order — Pay via Cash App"}
      </button>

      <p style={{ fontSize: 11, color: "#9ca3af", textAlign: "center", margin: 0 }}>
        Orders are fulfilled only after Cash App payment is confirmed. Typically within 1–2 hours.
      </p>
    </div>
  );
}
