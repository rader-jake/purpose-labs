"use client";

/**
 * FbclidCapture — invisible component mounted in the root layout.
 * On every page load, reads fbclid from the URL and stores it as _fbc cookie
 * so Meta CAPI can send it with server-side events (improves EMQ).
 *
 * fbc format: fb.1.{timestamp_ms}.{fbclid}
 * Cookie lifetime: 90 days (Meta spec)
 */

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export function FbclidCapture() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const fbclid = searchParams.get("fbclid");
    if (!fbclid) return;

    const fbc = `fb.1.${Date.now()}.${fbclid}`;
    const expires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `_fbc=${encodeURIComponent(fbc)};expires=${expires};path=/;SameSite=Lax`;
  }, [searchParams]);

  return null;
}
