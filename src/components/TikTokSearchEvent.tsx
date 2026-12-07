"use client";

import { useEffect } from "react";
import { trackSearch } from "@/lib/tiktok-pixel";
import { trackMetaEvent } from "@/lib/meta-pixel";

export function TikTokSearchEvent({ query }: { query: string }) {
  useEffect(() => {
    if (query) {
      trackSearch(query);
      void trackMetaEvent({ event: "Search", search_string: query });
    }
  }, [query]);
  return null;
}
