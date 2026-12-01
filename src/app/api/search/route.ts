import { NextRequest, NextResponse } from "next/server";

const WC_BASE = "https://joshuar120.sg-host.com/wp-json/wc/v3";
const WC_KEY = "ck_a1f40e9cce84ad42533a358083d6b819b670d7c9";
const WC_SECRET = "cs_7964f8082bcbe98d4688a0697eb40a611b538de8";

// Keyword aliases — map search terms to product IDs
// Add more here as needed: { terms: [...], id: <woo product id> }
const KEYWORD_ALIASES: { terms: string[]; id: number }[] = [
  { terms: ["reta", "retatrutide", "glp3", "glp-3", "3rt", "glp"], id: 100 },
  { terms: ["glp", "tirzepatide", "tz"], id: 1936 },
];

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  if (!q) return NextResponse.json({ products: [] });

  const auth = "Basic " + Buffer.from(`${WC_KEY}:${WC_SECRET}`).toString("base64");

  // Find all alias matches for the query
  const aliasMatches = KEYWORD_ALIASES.filter(a => a.terms.some(t => t.includes(q) || q.includes(t)));

  // Run normal search + all alias lookups in parallel
  const mainFetch = fetch(`${WC_BASE}/products?search=${encodeURIComponent(q)}&per_page=8&status=publish`, {
    headers: { Authorization: auth },
    next: { revalidate: 60 },
  });

  const aliasFetches = aliasMatches.map(a =>
    fetch(`${WC_BASE}/products/${a.id}`, {
      headers: { Authorization: auth },
      next: { revalidate: 300 },
    })
  );

  const [mainRes, ...aliasResponses] = await Promise.all([mainFetch, ...aliasFetches]);

  if (!mainRes.ok) return NextResponse.json({ products: [] });
  const mainProducts: any[] = await mainRes.json();

  const aliasProducts: any[] = [];
  for (const r of aliasResponses) {
    if (r.ok) aliasProducts.push(await r.json());
  }

  // Merge: alias products first, then normal results (no dupes)
  let products = [...mainProducts];
  for (const ap of aliasProducts.reverse()) {
    if (!products.find((p: any) => p.id === ap.id)) {
      products = [ap, ...products];
    }
  }

  return NextResponse.json({ products: products.slice(0, 8) });
}
