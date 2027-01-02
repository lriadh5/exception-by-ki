import type { Product, ProductVariant } from "@/lib/shopify/types";
import { isOnSale, salePrice } from "@/lib/commerce/sale";
import { numericId } from "@/lib/shopify/gid";
import { structuredDescription } from "@/lib/shopify/description";
import { SITE_URL } from "@/lib/env";

const BRAND_NAME = "Awla Home Decor";
const MAX_ADDITIONAL_IMAGES = 10;

export type ProductFeedItem = {
  id: string;
  /** Only set when the product has more than one variant — see Google's item_group_id spec. */
  itemGroupId?: string;
  title: string;
  description: string;
  link: string;
  imageLink: string;
  additionalImageLinks: string[];
  availability: "in_stock" | "out_of_stock";
  condition: "new";
  /** "19.99 USD" — Google's required price format. */
  price: string;
  /** Same format as `price`; only set while the sale is on. */
  salePrice?: string;
  brand: string;
  productType?: string;
  color?: string;
  size?: string;
  identifierExists: "no";
};

function formatPrice(amount: number, currencyCode: string): string {
  return `${amount.toFixed(2)} ${currencyCode}`;
}

function hasTbd(text: string): boolean {
  return /\bTBD\b/i.test(text);
}

/**
 * Shopify's own `product.description` is flattened with no spacing
 * between blocks/headings and can still hold a raw "TBD" (see
 * lib/shopify/description.ts) — feed items use the same clean text the
 * product page renders instead, falling back to seoDescription then the
 * title rather than ever shipping an empty or "TBD" description.
 */
function feedDescription(product: Product): string {
  const structured = structuredDescription(product);
  if (structured) return structured;
  if (product.seoDescription && !hasTbd(product.seoDescription)) return product.seoDescription;
  return product.title;
}

function variantOptionValue(variant: ProductVariant, optionName: string): string | undefined {
  return variant.selectedOptions.find((opt) => opt.name.toLowerCase() === optionName.toLowerCase())
    ?.value;
}

function productLink(product: Product, variant: ProductVariant, hasMultipleVariants: boolean): string {
  const base = `${SITE_URL}/products/${product.handle}`;
  return hasMultipleVariants ? `${base}?variant=${numericId(variant.id)}` : base;
}

/**
 * One feed item per variant, built entirely from real Shopify data — no
 * invented GTIN/MPN/material/size (see lib/feeds/product-feed.test.ts).
 */
export function buildProductFeedItems(products: Product[]): ProductFeedItem[] {
  const items: ProductFeedItem[] = [];

  for (const product of products) {
    const hasMultipleVariants = product.variants.length > 1;
    const onSale = isOnSale(product);
    const description = feedDescription(product);
    const productImages = product.images
      .map((image) => image.url)
      .filter((url): url is string => Boolean(url));

    for (const variant of product.variants) {
      // Every live product has at least one real photo (see the product
      // photo lightbox work) — this empty-string fallback only guards
      // against the type, it isn't expected to fire.
      const imageLink = variant.image?.url ?? productImages[0] ?? "";
      const additionalImageLinks = productImages
        .filter((url) => url !== imageLink)
        .slice(0, MAX_ADDITIONAL_IMAGES);
      const inStock = variant.available && variant.quantityAvailable > 0;

      items.push({
        id: numericId(variant.id),
        itemGroupId: hasMultipleVariants ? numericId(product.id) : undefined,
        title: hasMultipleVariants ? `${product.title} — ${variant.title}` : product.title,
        description,
        link: productLink(product, variant, hasMultipleVariants),
        imageLink,
        additionalImageLinks,
        availability: inStock ? "in_stock" : "out_of_stock",
        condition: "new",
        price: formatPrice(variant.price.amount, variant.price.currencyCode),
        salePrice: onSale
          ? formatPrice(salePrice(variant.price).amount, variant.price.currencyCode)
          : undefined,
        brand: BRAND_NAME,
        productType: product.category,
        color: variantOptionValue(variant, "Color"),
        size: variantOptionValue(variant, "Size"),
        identifierExists: "no",
      });
    }
  }

  return items;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function itemXml(item: ProductFeedItem): string {
  const fields = [
    `<g:id>${escapeXml(item.id)}</g:id>`,
    item.itemGroupId && `<g:item_group_id>${escapeXml(item.itemGroupId)}</g:item_group_id>`,
    `<title>${escapeXml(item.title)}</title>`,
    `<description>${escapeXml(item.description)}</description>`,
    `<link>${escapeXml(item.link)}</link>`,
    `<g:image_link>${escapeXml(item.imageLink)}</g:image_link>`,
    ...item.additionalImageLinks.map(
      (url) => `<g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`
    ),
    `<g:availability>${item.availability}</g:availability>`,
    `<g:condition>${item.condition}</g:condition>`,
    `<g:price>${escapeXml(item.price)}</g:price>`,
    item.salePrice && `<g:sale_price>${escapeXml(item.salePrice)}</g:sale_price>`,
    `<g:brand>${escapeXml(item.brand)}</g:brand>`,
    item.productType && `<g:product_type>${escapeXml(item.productType)}</g:product_type>`,
    item.color && `<g:color>${escapeXml(item.color)}</g:color>`,
    item.size && `<g:size>${escapeXml(item.size)}</g:size>`,
    `<g:identifier_exists>${item.identifierExists}</g:identifier_exists>`,
  ].filter((field): field is string => Boolean(field));

  return `<item>\n      ${fields.join("\n      ")}\n    </item>`;
}

/**
 * Renders RSS 2.0 with the Google Merchant Center namespace — read by
 * Google, Meta, Pinterest, and TikTok's shopping feed importers alike. See
 * https://support.google.com/merchants/answer/7052112.
 */
export function renderProductFeedXml(items: ProductFeedItem[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(BRAND_NAME)} Product Feed</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>Product feed for ${escapeXml(BRAND_NAME)} (${escapeXml(SITE_URL)})</description>
    ${items.map(itemXml).join("\n    ")}
  </channel>
</rss>
`;
}
