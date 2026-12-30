import type { Metadata } from "next";
import { listAllProducts } from "@/lib/shopify/client";
import { ProductCard } from "@/components/commerce/ProductCard";
import { Breadcrumbs } from "@/components/commerce/Breadcrumbs";
import { Pagination } from "@/components/commerce/Pagination";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { SITE_URL } from "@/lib/env";
import { parseSortParam, sortProducts } from "@/lib/commerce/sort";
import { collectCategories, filterByCategory } from "@/lib/commerce/filter";
import { paginate, parsePageParam } from "@/lib/commerce/pagination";
import { ProductFilterBar } from "@/components/commerce/ProductFilterBar";

type SearchParams = Record<string, string | string[] | undefined>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const isFiltered = Boolean(sp.sort || sp.category || sp.page);

  return {
    title: "Shop All",
    description: "Browse every piece from Awla Home Decor in one place.",
    alternates: { canonical: "/shop-all" },
    robots: isFiltered ? { index: false, follow: true } : undefined,
  };
}

export default async function ShopAllPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const allProducts = await listAllProducts();

  const sort = parseSortParam(sp.sort);
  const categories = collectCategories(allProducts);
  const filtered = filterByCategory(allProducts, sp.category);
  const sorted = sortProducts(filtered, sort);
  const { items: products, page, totalPages } = paginate(sorted, parsePageParam(sp.page));

  const activeCategory = Array.isArray(sp.category) ? sp.category[0] : sp.category;

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Shop All", path: "/shop-all" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Shop All",
          description: "Browse every piece from Awla Home Decor in one place.",
          url: `${SITE_URL}/shop-all`,
          numberOfItems: allProducts.length,
        }}
      />

      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Shop All" }]} />

      <header className="mb-10 max-w-2xl">
        <h1 className="font-serif text-3xl mb-3">Shop All</h1>
        <p className="text-ink-soft">Every piece from Awla Home Decor, in one place.</p>
      </header>

      {allProducts.length === 0 ? (
        <p className="text-ink-soft">New pieces are on their way.</p>
      ) : (
        <>
          <ProductFilterBar
            basePath="/shop-all"
            categories={categories}
            activeCategory={activeCategory}
            sort={sort}
          />

          {products.length === 0 ? (
            <p className="text-ink-soft">No pieces match that filter yet.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <Pagination
            basePath="/shop-all"
            currentParams={sp}
            page={page}
            totalPages={totalPages}
          />
        </>
      )}
    </div>
  );
}
