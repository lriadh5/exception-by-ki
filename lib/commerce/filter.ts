import type { Product } from "@/lib/shopify/types";

export function collectCategories(products: Product[]): string[] {
  const set = new Set<string>();
  products.forEach((p) => {
    if (p.category) set.add(p.category);
  });
  return Array.from(set).sort();
}

export function filterByCategory(products: Product[], category: string | string[] | undefined): Product[] {
  const value = Array.isArray(category) ? category[0] : category;
  if (!value) return products;
  return products.filter((p) => p.category === value);
}
