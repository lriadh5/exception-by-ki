import type { Money, Product } from "@/lib/shopify/types";

/**
 * The live "20% Off Everything (Except Olive Wood)" automatic discount —
 * see the Shopify admin automatic discount of the same name. Keep the
 * percentage and the excluded collection in sync with that discount so
 * the price shown here always matches Shopify's hosted checkout exactly.
 *
 * The discount itself targets explicit product IDs (Shopify's automatic
 * discounts have no "all products except this collection" rule), so a
 * brand-new product added to the store later needs to be added to the
 * discount in Shopify admin to get the same treatment it gets here.
 */
export const SALE_PERCENTAGE = 0.2;
const EXCLUDED_COLLECTION_HANDLE = "olive-wood";

export function isOnSale(product: Pick<Product, "collectionHandles">): boolean {
  return !product.collectionHandles.includes(EXCLUDED_COLLECTION_HANDLE);
}

/** Rounds in cents, matching how Shopify rounds a percentage-off line discount. */
export function salePrice(price: Money): Money {
  const cents = Math.round(price.amount * 100);
  const saleCents = Math.round(cents * (1 - SALE_PERCENTAGE));
  return { ...price, amount: saleCents / 100 };
}
