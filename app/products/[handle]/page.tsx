import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getCollection, getProduct, listAllProducts, listProductsByCollection } from "@/lib/shopify/client";
import { getGuidesForProduct } from "@/lib/content/client";
import { ProductDetail } from "@/components/commerce/ProductDetail";
import { ProductDetailFromQuery } from "@/components/commerce/ProductDetailFromQuery";
import { Breadcrumbs } from "@/components/commerce/Breadcrumbs";
import { RecentlyViewedStrip } from "@/components/commerce/RecentlyViewedStrip";
import { ProductCard } from "@/components/commerce/ProductCard";
import { ReviewsSection } from "@/components/commerce/ReviewsSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, productSchema } from "@/lib/seo/schema";
import { getReviews, getSummary } from "@/lib/reviews/client";
import { structuredDescription } from "@/lib/shopify/description";

export async function generateStaticParams() {
  const products = await listAllProducts();
  return products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) return {};
  const description = product.seoDescription || structuredDescription(product);
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: {
      title: product.title,
      description,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  const primaryCollectionHandle = product.collectionHandles[0];
  const [collection, collectionProducts, reviews, reviewSummary, guides] = await Promise.all([
    primaryCollectionHandle ? getCollection(primaryCollectionHandle) : Promise.resolve(undefined),
    primaryCollectionHandle ? listProductsByCollection(primaryCollectionHandle) : Promise.resolve([]),
    getReviews(product.handle),
    getSummary(product.handle),
    getGuidesForProduct(product.handle),
  ]);
  const recommendations = collectionProducts.filter((p) => p.handle !== product.handle).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <JsonLd data={productSchema(product, reviewSummary)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          ...(collection ? [{ name: collection.title, path: `/collections/${collection.handle}` }] : []),
          { name: product.title, path: `/products/${product.handle}` },
        ])}
      />

      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          ...(collection ? [{ name: collection.title, href: `/collections/${collection.handle}` }] : []),
          { name: product.title },
        ]}
      />

      {/*
        ProductDetailFromQuery reads ?variant= (e.g. from the product feed's
        multi-variant links) client-side. Wrapping it in Suspense keeps this
        page statically generated — the fallback is the same default-variant
        view a direct /products/{handle} visit gets, so there's no flash of
        unrelated content before hydration picks up the query param.
      */}
      <Suspense fallback={<ProductDetail product={product} guides={guides} />}>
        <ProductDetailFromQuery product={product} guides={guides} />
      </Suspense>

      {recommendations.length > 0 && (
        <section className="mt-20 border-t border-line pt-10">
          <h2 className="font-serif text-xl mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewedStrip
        current={{ handle: product.handle, title: product.title, image: product.images[0], price: product.variants[0].price }}
      />

      <ReviewsSection reviews={reviews} summary={reviewSummary} />
    </div>
  );
}
