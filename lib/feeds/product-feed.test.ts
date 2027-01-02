import { describe, expect, it } from "vitest";
import { buildProductFeedItems, renderProductFeedXml } from "./product-feed";
import { parseProductDescription } from "@/lib/shopify/description";
import type { Product } from "@/lib/shopify/types";

const GRADIENT = { from: "#fff", to: "#fff" };

const singleVariant: Product = {
  id: "gid://shopify/Product/100",
  handle: "olive-wood-honey-pot",
  title: "Olive Wood Honey Pot with Dipper",
  description: "A hand-carved olive wood honey pot with its own dipper.",
  descriptionIntroHtml: "",
  descriptionSections: [],
  collectionHandles: ["olive-wood"],
  images: [
    { alt: "Honey pot", url: "https://cdn.shopify.com/honey-pot-1.jpg", ...GRADIENT },
    { alt: "Honey pot detail", url: "https://cdn.shopify.com/honey-pot-2.jpg", ...GRADIENT },
  ],
  options: [],
  occasion: [],
  category: "Serveware",
  variants: [
    {
      id: "gid://shopify/ProductVariant/1001",
      title: "Default Title",
      price: { amount: 28, currencyCode: "USD" },
      available: true,
      quantityAvailable: 12,
      selectedOptions: [],
    },
  ],
};

// Two option dimensions (Size x Finish) — Finish isn't one of Google's
// fields, so it should never leak into g:color or g:size.
const multiVariant: Product = {
  id: "gid://shopify/Product/200",
  handle: "hand-hammered-silver-casserole",
  title: "Hand-Hammered Silver Casserole",
  description: "A hand-hammered stainless steel casserole with lid.",
  descriptionIntroHtml: "",
  descriptionSections: [],
  collectionHandles: ["cookware"],
  images: [{ alt: "Casserole", url: "https://cdn.shopify.com/casserole.jpg", ...GRADIENT }],
  options: [
    { name: "Size", values: ["8 Quart", "10 Quart"] },
    { name: "Finish", values: ["Polished Silver", "Brushed Nickel"] },
  ],
  occasion: [],
  category: "Cookware",
  variants: [
    {
      id: "gid://shopify/ProductVariant/2001",
      title: "8 Quart / Polished Silver",
      price: { amount: 245, currencyCode: "USD" },
      available: true,
      quantityAvailable: 5,
      selectedOptions: [
        { name: "Size", value: "8 Quart" },
        { name: "Finish", value: "Polished Silver" },
      ],
      image: { alt: "8qt", url: "https://cdn.shopify.com/casserole-8qt.jpg", ...GRADIENT },
    },
    {
      id: "gid://shopify/ProductVariant/2002",
      title: "10 Quart / Brushed Nickel",
      price: { amount: 315, currencyCode: "USD" },
      available: false,
      quantityAvailable: 0,
      selectedOptions: [
        { name: "Size", value: "10 Quart" },
        { name: "Finish", value: "Brushed Nickel" },
      ],
    },
  ],
};

const colorVariant: Product = {
  id: "gid://shopify/Product/300",
  handle: "velvet-arabic-calligraphy-pillow-cover",
  title: "Velvet Arabic Calligraphy Pillow Cover",
  description: "A velvet pillow cover with embroidered Arabic calligraphy.",
  descriptionIntroHtml: "",
  descriptionSections: [],
  collectionHandles: ["textiles"],
  images: [{ alt: "Pillow", url: "https://cdn.shopify.com/pillow.jpg", ...GRADIENT }],
  options: [{ name: "Color", values: ["Sage Green", "Burgundy"] }],
  occasion: [],
  variants: [
    {
      id: "gid://shopify/ProductVariant/3001",
      title: "Sage Green",
      price: { amount: 42, currencyCode: "USD" },
      available: true,
      quantityAvailable: 3,
      selectedOptions: [{ name: "Color", value: "Sage Green" }],
    },
    {
      id: "gid://shopify/ProductVariant/3002",
      title: "Burgundy",
      price: { amount: 42, currencyCode: "USD" },
      available: true,
      quantityAvailable: 3,
      selectedOptions: [{ name: "Color", value: "Burgundy" }],
    },
  ],
};

describe("buildProductFeedItems", () => {
  it("produces exactly one item per variant", () => {
    const items = buildProductFeedItems([singleVariant, multiVariant, colorVariant]);
    expect(items).toHaveLength(
      singleVariant.variants.length + multiVariant.variants.length + colorVariant.variants.length
    );
  });

  it("omits g:item_group_id for a single-variant product and links to the bare product URL", () => {
    const [item] = buildProductFeedItems([singleVariant]);
    expect(item.itemGroupId).toBeUndefined();
    expect(item.link).toMatch(/\/products\/olive-wood-honey-pot$/);
    expect(item.link).not.toContain("?variant=");
  });

  it("sets g:item_group_id to the numeric product id for a multi-variant product, and links each variant with ?variant=", () => {
    const items = buildProductFeedItems([multiVariant]);
    expect(items.every((i) => i.itemGroupId === "200")).toBe(true);
    expect(items[0].id).toBe("2001");
    expect(items[0].link).toMatch(/\/products\/hand-hammered-silver-casserole\?variant=2001$/);
    expect(items[1].link).toMatch(/\?variant=2002$/);
  });

  it("formats the full price and the live sale price in Google's '<amount> <currency>' format", () => {
    const [item] = buildProductFeedItems([singleVariant]);
    expect(item.price).toBe("28.00 USD");
    expect(item.salePrice).toBe("22.40 USD"); // 28 * (1 - 20%)
  });

  it("reports real stock: in_stock when available with quantity, out_of_stock otherwise", () => {
    const [inStockItem, outOfStockItem] = buildProductFeedItems([multiVariant]);
    expect(inStockItem.availability).toBe("in_stock");
    expect(outOfStockItem.availability).toBe("out_of_stock");
  });

  it("never invents g:color or g:size from an option Google doesn't define (e.g. Finish)", () => {
    const [item] = buildProductFeedItems([multiVariant]);
    expect(item.size).toBe("8 Quart");
    expect(item.color).toBeUndefined();
  });

  it("sets g:color from a real Color option", () => {
    const [sage, burgundy] = buildProductFeedItems([colorVariant]);
    expect(sage.color).toBe("Sage Green");
    expect(burgundy.color).toBe("Burgundy");
    expect(sage.size).toBeUndefined();
  });

  it("never sets g:identifier_exists to anything but 'no' (no invented GTIN/MPN)", () => {
    const items = buildProductFeedItems([singleVariant, multiVariant, colorVariant]);
    expect(items.every((i) => i.identifierExists === "no")).toBe(true);
  });

  it("caps additional images at 10 and never repeats the main image_link", () => {
    const manyImages: Product = {
      ...singleVariant,
      images: Array.from({ length: 15 }, (_, i) => ({
        alt: `Photo ${i}`,
        url: `https://cdn.shopify.com/photo-${i}.jpg`,
        ...GRADIENT,
      })),
    };
    const [item] = buildProductFeedItems([manyImages]);
    expect(item.additionalImageLinks).toHaveLength(10);
    expect(item.additionalImageLinks).not.toContain(item.imageLink);
  });
});

describe("buildProductFeedItems — descriptions", () => {
  // Builds a fixture the way lib/shopify/map.ts does for real Shopify data:
  // descriptionIntroHtml/descriptionSections/dimensions come from parsing
  // raw HTML, not typed by hand. `description` is deliberately set to a
  // run-together, TBD-laden string — simulating Shopify's own flattened
  // field — so a test failure here would mean the feed fell back to it.
  function productWithDescription(rawHtml: string, overrides: Partial<Product> = {}): Product {
    const parsed = parseProductDescription(rawHtml);
    return {
      ...singleVariant,
      description: "MaterialsTBD",
      descriptionIntroHtml: parsed.introHtml,
      descriptionSections: parsed.sections,
      dimensions: parsed.dimensions,
      ...overrides,
    };
  }

  it("never includes TBD when a section is entirely TBD", () => {
    const product = productWithDescription(
      "<p>A set of two trays.</p><h3>Materials</h3><p>TBD</p><h3>Care</h3><p>Wipe clean.</p>"
    );
    const [item] = buildProductFeedItems([product]);
    expect(item.description).not.toMatch(/\bTBD\b/i);
    expect(item.description).toBe("A set of two trays. Care. Wipe clean.");
  });

  it("never includes TBD when a '(... TBD)' aside is present", () => {
    const product = productWithDescription(
      "<h3>Materials</h3><p>Stainless steel tiers and base; gold-tone blossom stem (plating type TBD).</p>"
    );
    const [item] = buildProductFeedItems([product]);
    expect(item.description).not.toMatch(/\bTBD\b/i);
  });

  it("never runs a heading into the next word", () => {
    const product = productWithDescription(
      "<h3>What it is</h3><p>A versatile serving piece ideal for everyday meals.</p>"
    );
    const [item] = buildProductFeedItems([product]);
    expect(item.description).toContain("What it is. A versatile");
    expect(item.description).not.toMatch(/[a-z](?=[A-Z])/);
  });

  it("falls back to seoDescription, then the title — never an empty or TBD description — without touching id/price/link/image/stock", () => {
    const allTbd = productWithDescription("<h3>Materials</h3><p>TBD</p>", { seoDescription: undefined });
    const [noFallbackItem] = buildProductFeedItems([allTbd]);
    expect(noFallbackItem.description).toBe(allTbd.title);
    expect(noFallbackItem.id).toBe("1001");
    expect(noFallbackItem.price).toBe("28.00 USD");
    expect(noFallbackItem.link).toMatch(/\/products\/olive-wood-honey-pot$/);
    expect(noFallbackItem.imageLink).toBe("https://cdn.shopify.com/honey-pot-1.jpg");
    expect(noFallbackItem.availability).toBe("in_stock");

    const withSeo = productWithDescription("<h3>Materials</h3><p>TBD</p>", {
      seoDescription: "A hand-carved honey pot, 4 inches tall.",
    });
    const [seoItem] = buildProductFeedItems([withSeo]);
    expect(seoItem.description).toBe("A hand-carved honey pot, 4 inches tall.");
  });
});

describe("renderProductFeedXml", () => {
  it("declares RSS 2.0 with the Google Merchant namespace", () => {
    const xml = renderProductFeedXml(buildProductFeedItems([singleVariant]));
    expect(xml).toContain('<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">');
  });

  it("escapes XML-significant characters in titles and descriptions", () => {
    const unsafeTitle: Product = {
      ...singleVariant,
      title: 'Spoon & "Fork" Set <Gift>',
    };
    const xml = renderProductFeedXml(buildProductFeedItems([unsafeTitle]));
    expect(xml).not.toContain("<Gift>");
    expect(xml).toContain("Spoon &amp; &quot;Fork&quot; Set &lt;Gift&gt;");
  });
});
