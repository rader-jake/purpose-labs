import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({
    WC_PROXY_URL: process.env.WC_PROXY_URL ?? "NOT SET",
    WC_PROXY_SECRET: process.env.WC_PROXY_SECRET ? "SET" : "NOT SET",
  });
}
