import type { Money, Product } from "@/lib/shopify/types";

/**
 * The live "20% Off Everything" automatic discount — see the Shopify admin
 * automatic discount of the same name. Keep the percentage in sync with
 * that discount so the price shown here always matches Shopify's hosted
 * checkout exactly.
 *
 * The discount targets explicit product IDs, not "all products" as a rule
 * (Shopify's automatic discounts have no catalog-wide option that also
 * auto-includes future products), so a brand-new product added to the
 * store later needs to be added to the discount in Shopify admin to get
 * the same treatment it gets here.
 */
export const SALE_PERCENTAGE = 0.2;

// Takes a product (unused for now) so call sites don't need to change if a
// future discount excludes a collection again.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function isOnSale(_product: Pick<Product, "collectionHandles">): boolean {
  return true;
}

/** Rounds in cents, matching how Shopify rounds a percentage-off line discount. */
export function salePrice(price: Money): Money {
  const cents = Math.round(price.amount * 100);
  const saleCents = Math.round(cents * (1 - SALE_PERCENTAGE));
  return { ...price, amount: saleCents / 100 };
}
