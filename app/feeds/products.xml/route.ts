import { listAllProducts } from "@/lib/shopify/client";
import { IS_PREVIEW_MODE } from "@/lib/env";
import { buildProductFeedItems, renderProductFeedXml } from "@/lib/feeds/product-feed";

// shopifyFetch() itself revalidates every 60s (see lib/shopify/shopify-fetch.ts),
// comfortably inside the "at least hourly" requirement for this feed.

export async function GET(): Promise<Response> {
  if (IS_PREVIEW_MODE) {
    return new Response("Product feed unavailable: no Shopify store is connected.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  let products;
  try {
    products = await listAllProducts();
  } catch (error) {
    console.error("[awla-home-decor] Failed to build /feeds/products.xml:", error);
    return new Response("Product feed temporarily unavailable.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const xml = renderProductFeedXml(buildProductFeedItems(products));
  return new Response(xml, {
    status: 200,
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
