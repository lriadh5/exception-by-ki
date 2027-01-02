/**
 * Extracts the trailing numeric id from a Shopify GID, e.g.
 * "gid://shopify/ProductVariant/123" -> "123". Used wherever a numeric id
 * is required instead of the full GID — e.g. Merchant Center feeds and
 * ?variant= query params (see lib/feeds/product-feed.ts).
 */
export function numericId(gid: string): string {
  const match = gid.match(/(\d+)$/);
  return match ? match[1] : gid;
}
