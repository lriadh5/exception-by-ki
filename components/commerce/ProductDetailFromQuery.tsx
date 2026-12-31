"use client";

import { useSearchParams } from "next/navigation";
import type { Product } from "@/lib/shopify/types";
import type { ContentRecord } from "@/lib/content/types";
import { ProductDetail } from "./ProductDetail";
import { selectionsForVariantId } from "@/lib/shopify/variant";

/**
 * Reads ?variant= client-side so the page itself (app/products/[handle]/page.tsx)
 * stays statically generated — see the <Suspense> wrapper there, whose
 * fallback is the default-variant <ProductDetail> rendered directly.
 */
export function ProductDetailFromQuery({ product, guides }: { product: Product; guides: ContentRecord[] }) {
  const variantId = useSearchParams().get("variant") ?? undefined;
  return (
    <ProductDetail product={product} guides={guides} initialSelections={selectionsForVariantId(product, variantId)} />
  );
}
