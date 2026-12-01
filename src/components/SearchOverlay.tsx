"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

interface SearchResult {
  id: number;
  name: string;
  slug: string;
  price: string;
  regular_price: string;
  sale_price: string;
  images: { src: string }[];
  categories?: { id: number; name: string }[];
}

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        setResults(data.products ?? []);
      } catch {}
      setLoading(false);
    }, 280);
  }, [query]);

  const goToSearch = () => {
    if (query.trim()) {
      onClose();
      window.location.href = `/search?q=${encodeURIComponent(query.trim())}`;
    }
  };

  const formatPrice = (p: SearchResult) => {
    if (p.sale_price) return `$${parseFloat(p.sale_price).toFixed(2)}`;
    if (p.price) return `$${parseFloat(p.price).toFixed(2)}`;
    return "";
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0,0,0,0.75)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: 72,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 620,
          margin: "0 16px",
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
          background: "#0d1117",
          border: "1px solid #2a3a5c",
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Input row */}
        <div style={{ display: "flex", alignItems: "center", padding: "4px 4px 4px 16px", borderBottom: "1px solid #1e2d4a", gap: 8 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4e8ef7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search peptides..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") goToSearch(); }}
            style={{
              flex: 1,
              padding: "14px 10px",
              fontSize: 17,
              border: "none",
              outline: "none",
              color: "#fff",
              fontFamily: "inherit",
              background: "transparent",
              caretColor: "#4e8ef7",
            }}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              style={{ padding: "8px 10px", background: "none", border: "none", cursor: "pointer", color: "#667", fontSize: 22, lineHeight: 1 }}
            >
              ×
            </button>
          )}
          <button
            onClick={goToSearch}
            style={{ padding: "10px 14px", background: "#1B2A4A", border: "none", cursor: "pointer", borderRadius: 10, margin: 4, display: "flex", alignItems: "center" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>
        </div>

        {/* Results */}
        <div style={{ maxHeight: 440, overflowY: "auto" }}>
          {loading && (
            <div style={{ padding: "20px", color: "#4e8ef7", fontSize: 13, textAlign: "center" }}>Searching...</div>
          )}

          {!loading && results.length > 0 && (
            <>
              {results.slice(0, 6).map(p => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  onClick={onClose}
                  style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", textDecoration: "none", borderBottom: "1px solid #131c2e", transition: "background 0.1s" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#111b30")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  {p.images?.[0]?.src ? (
                    <img src={p.images[0].src} alt={p.name} width={50} height={50} style={{ borderRadius: 6, objectFit: "cover", flexShrink: 0, background: "#1a2540" }} />
                  ) : (
                    <div style={{ width: 50, height: 50, borderRadius: 6, background: "#1a2540", flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: "#fff", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                    <div style={{ color: "#4e8ef7", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>
                      {p.categories?.[0]?.name ?? "Peptides"}
                    </div>
                  </div>
                  <div style={{ color: "#fff", fontSize: 14, fontWeight: 700, flexShrink: 0 }}>{formatPrice(p)}</div>
                </Link>
              ))}
              <button
                onClick={goToSearch}
                style={{ width: "100%", padding: "14px", background: "none", border: "none", borderTop: "1px solid #1e2d4a", cursor: "pointer", color: "#4e8ef7", fontSize: 13, fontWeight: 600, letterSpacing: "0.05em" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#111b30")}
                onMouseLeave={e => (e.currentTarget.style.background = "none")}
              >
                See all results for "{query}" →
              </button>
            </>
          )}

          {!loading && query.trim() && results.length === 0 && (
            <div style={{ padding: "30px 20px", color: "#445", fontSize: 14, textAlign: "center" }}>
              No products found for "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
