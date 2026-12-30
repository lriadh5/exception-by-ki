import type { Collection, Product } from "./types";
import { parseProductDescription } from "./description";

// Minimal shapes for the fields we query — not the full Storefront API schema.
type ShopifyMoney = { amount: string; currencyCode: string };
type ShopifyEdge<T> = { edges: { node: T }[] };

type ShopifyVariantNode = {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
  selectedOptions: { name: string; value: string }[];
  price: ShopifyMoney;
  image: { url: string; altText: string | null } | null;
};

type ShopifyProductNode = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  productType: string | null;
  seo: { title: string | null; description: string | null } | null;
  images: ShopifyEdge<{ url: string; altText: string | null }>;
  options: { name: string; values: string[] }[];
  variants: ShopifyEdge<ShopifyVariantNode>;
  collections: ShopifyEdge<{ handle: string }>;
};

type ShopifyCollectionNode = {
  handle: string;
  title: string;
  description: string;
};

// Neutral placeholder gradient used only if a Shopify product somehow has
// no images yet — ProductSwatch renders the real photo whenever url exists.
const FALLBACK_GRADIENT = { from: "#e4dccb", to: "#f1ebe1" };

export function mapShopifyProduct(node: ShopifyProductNode): Product {
  const parsed = parseProductDescription(node.descriptionHtml);
  const images =
    node.images.edges.length > 0
      ? node.images.edges.map((e) => ({
          alt: e.node.altText ?? node.title,
          url: e.node.url,
          ...FALLBACK_GRADIENT,
        }))
      : [{ alt: node.title, ...FALLBACK_GRADIENT }];

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    descriptionIntroHtml: parsed.introHtml,
    descriptionSections: parsed.sections,
    dimensions: parsed.dimensions,
    seoDescription: node.seo?.description || undefined,
    collectionHandles: node.collections.edges.map((e) => e.node.handle),
    images,
    options: node.options,
    category: node.productType || undefined,
    careInstructions: undefined,
    occasion: [],
    variants: node.variants.edges.map((e) => ({
      id: e.node.id,
      title: e.node.title,
      price: {
        amount: Number(e.node.price.amount),
        currencyCode: e.node.price.currencyCode,
      },
      available: e.node.availableForSale,
      quantityAvailable: e.node.quantityAvailable ?? 0,
      selectedOptions: e.node.selectedOptions,
      image: e.node.image
        ? { alt: e.node.image.altText ?? node.title, url: e.node.image.url, ...FALLBACK_GRADIENT }
        : undefined,
    })),
  };
}

export function mapShopifyCollection(node: ShopifyCollectionNode): Collection {
  return {
    handle: node.handle,
    title: node.title,
    description: node.description,
  };
}

export type { ShopifyProductNode, ShopifyCollectionNode, ShopifyEdge };
