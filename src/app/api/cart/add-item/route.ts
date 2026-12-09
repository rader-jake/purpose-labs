import { NextRequest, NextResponse } from "next/server";
import { addCartItem, StoreApiError } from "@/lib/cart/storeApi";
import { ensureTokens, readTokens, writeTokens } from "@/lib/cart/session";
import { finalizeCart } from "@/lib/cart/bogoSync";
import type { Cart } from "@/lib/cart/types";

export async function POST(request: NextRequest) {
  try {
    const { id, quantity } = await request.json();
    if (typeof id !== "number" || typeof quantity !== "number") {
      return NextResponse.json(
        { message: "id and quantity must be numbers" },
        { status: 400 }
      );
    }

    const serverTokens = await readTokens();
    // If client sends a cart token (from localStorage) and we don't have one server-side,
    // use it so the item is added to the correct existing WC session instead of creating a new one.
    const clientCartToken = request.headers.get("x-wc-cart-token");
    const mergedTokens = {
      ...serverTokens,
      cartToken: serverTokens.cartToken || clientCartToken || undefined,
    };

    async function attemptAddItem(tokensToUse: Awaited<ReturnType<typeof ensureTokens>>) {
      const { data, tokens: nextTokens } = await addCartItem(tokensToUse, id, quantity);
      const { cart: finalCart, tokens: finalTokens } = await finalizeCart(data as Cart, nextTokens);
      await writeTokens(finalTokens);
      const res = NextResponse.json(finalCart);
      if (finalTokens.cartToken) res.headers.set("x-cart-token", finalTokens.cartToken);
      return res;
    }

    try {
      const tokens = await ensureTokens(mergedTokens);
      return await attemptAddItem(tokens);
    } catch (error) {
      // "The string did not match the expected pattern" = stale/invalid nonce.
      // Clear tokens and retry with a fresh session bootstrapped from scratch.
      const isStaleSession =
        error instanceof StoreApiError &&
        typeof error.message === "string" &&
        (error.message.includes("did not match the expected pattern") ||
          error.message.includes("Invalid nonce") ||
          error.status === 401 ||
          error.status === 403);

      if (isStaleSession) {
        console.log("[add-item] Stale session detected — bootstrapping fresh tokens and retrying");
        try {
          const freshTokens = await ensureTokens({ cartToken: undefined, nonce: undefined });
          return await attemptAddItem(freshTokens);
        } catch (retryError) {
          if (retryError instanceof StoreApiError) {
            return NextResponse.json({ message: retryError.message }, { status: retryError.status });
          }
          throw retryError;
        }
      }

      if (error instanceof StoreApiError) {
        return NextResponse.json({ message: error.message }, { status: error.status });
      }
      throw error;
    }
  } catch (outerError) {
    throw outerError;
  }
}
