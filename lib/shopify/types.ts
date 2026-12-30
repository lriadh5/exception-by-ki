export type Money = {
  amount: number;
  currencyCode: string;
};

/**
 * Product image. `url` is a real photo (from Shopify). `from`/`to` are a
 * brand-toned gradient used as a placeholder when no photo exists yet —
 * see components/commerce/ProductSwatch.tsx, which renders the photo when
 * `url` is present and falls back to the gradient otherwise.
 */
export type ProductImage = {
  alt: string;
  url?: string;
  from: string;
  to: string;
};

export type SelectedOption = {
  name: string;
  value: string;
};

/** One option dimension a product varies by, e.g. { name: "Size", values: ["10 inch", "12 inch"] }. */
export type ProductOption = {
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  price: Money;
  available: boolean;
  /** Units in stock. 0 means out of stock regardless of `available`. */
  quantityAvailable: number;
  selectedOptions: SelectedOption[];
  /** This variant's own representative photo (e.g. the Burgundy cape), when Shopify has one assigned. */
  image?: ProductImage;
};

/** One named section of a product's description, e.g. { heading: "Care", html: "<p>Hand wash.</p>" }. See lib/shopify/description.ts. */
export type DescriptionSection = { heading: string; html: string };

export type Product = {
  id: string;
  handle: string;
  title: string;
  /** Flattened plain text — kept for search indexing and as a metadata fallback. Prefer descriptionIntroHtml/descriptionSections for display. */
  description: string;
  /** Sanitized HTML for whatever came before the first section heading. */
  descriptionIntroHtml: string;
  /** The description's named sections (Materials, Care, ...) with "Dimensions" and any all-TBD section already removed — see lib/shopify/description.ts. */
  descriptionSections: DescriptionSection[];
  /** Plain-text real-world dimensions, when Shopify has them. Never "TBD" — see lib/shopify/description.ts. */
  dimensions?: string;
  /** Shopify's own SEO description (global.description_tag), when set — prefer this over `description` for <meta> tags. */
  seoDescription?: string;
  collectionHandles: string[];
  images: ProductImage[];
  /** Option dimensions this product varies by (size, color, material, finish, ...). */
  options: ProductOption[];
  variants: ProductVariant[];
  occasion: string[];
  /** Product category (Shopify's productType) — NOT a material despite the field's Shopify name; see lib/commerce/filter.ts. */
  category?: string;
  careInstructions?: string;
};

export type Collection = {
  handle: string;
  title: string;
  description: string;
};

export type CartLine = {
  lineId: string;
  productHandle: string;
  variantId: string;
  title: string;
  variantTitle: string;
  price: Money;
  image: ProductImage;
  quantity: number;
  /** Stock snapshot at add-to-cart time, used to clamp quantity changes in the cart. */
  quantityAvailable: number;
  /** Snapshot of the product's sale eligibility at add-to-cart time — see lib/commerce/sale.ts. */
  onSale: boolean;
};
