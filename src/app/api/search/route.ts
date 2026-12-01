import { NextRequest, NextResponse } from "next/server";

const WC_BASE = "https://joshuar120.sg-host.com/wp-json/wc/v3";
const WC_KEY = "ck_a1f40e9cce84ad42533a358083d6b819b670d7c9";
const WC_SECRET = "cs_7964f8082bcbe98d4688a0697eb40a611b538de8";

// Keyword aliases — map search terms to product IDs
// Add more here as needed: { terms: [...], id: <woo product id> }
const KEYWORD_ALIASES: { terms: string[]; id: number }[] = [
  { terms: ["reta", "retatrutide", "glp3", "glp-3", "3rt"], id: 100 },
];

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  if (!q) return NextResponse.json({ products: [] });

  const auth = "Basic " + Buffer.from(`${WC_KEY}:${WC_SECRET}`).toString("base64");

  // Check if the query matches any alias
  const aliasMatch = KEYWORD_ALIASES.find(a => a.terms.some(t => t.includes(q) || q.includes(t)));

  // Run normal search + alias lookup in parallel
  const fetches: Promise<Response>[] = [
    fetch(`${WC_BASE}/products?search=${encodeURIComponent(q)}&per_page=8&status=publish`, {
      headers: { Authorization: auth },
      next: { revalidate: 60 },
    }),
  ];

  if (aliasMatch) {
    fetches.push(
      fetch(`${WC_BASE}/products/${aliasMatch.id}`, {
        headers: { Authorization: auth },
        next: { revalidate: 300 },
      })
    );
  }

  const responses = await Promise.all(fetches);
  const [mainRes, aliasRes] = responses;

  if (!mainRes.ok) return NextResponse.json({ products: [] });
  const mainProducts: any[] = await mainRes.json();

  let aliasProduct: any = null;
  if (aliasRes && aliasRes.ok) {
    aliasProduct = await aliasRes.json();
  }

  // Merge: alias product first (if not already in results), then normal results
  let products = [...mainProducts];
  if (aliasProduct && !products.find((p: any) => p.id === aliasProduct.id)) {
    products = [aliasProduct, ...products];
  }

  return NextResponse.json({ products: products.slice(0, 8) });
}
