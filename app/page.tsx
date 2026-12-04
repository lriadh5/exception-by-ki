import Link from "next/link";
import Image from "next/image";
import { getFeaturedProducts, listCollections } from "@/lib/shopify/client";
import { getGuidesForCollection } from "@/lib/content/client";
import { ProductCard } from "@/components/commerce/ProductCard";
import { FadeIn } from "@/components/ui/FadeIn";

export default async function HomePage() {
  const [collections, featured, holidayGuides] = await Promise.all([
    listCollections(),
    getFeaturedProducts(4),
    getGuidesForCollection("holiday-hostess-gifts"),
  ]);

  return (
    <div>
      <section className="hero-brand-gradient text-paper">
        <div className="mx-auto max-w-7xl px-6 py-28 md:py-36 text-center">
          <p className="text-brand-light text-xs tracking-[0.3em] uppercase mb-4">
            Est. for the everyday table
          </p>
          <h1 className="font-serif text-4xl md:text-6xl leading-tight max-w-3xl mx-auto">
            Cookware and home pieces built to be kept
          </h1>
          <p className="mt-6 text-paper/70 max-w-xl mx-auto">
            Considered materials, honest craftsmanship, and a catalog that
            grows with your table — from everyday cookware to holiday and
            hostess gifting.
          </p>
          <Link
            href="/collections/cookware"
            className="inline-block mt-10 bg-paper text-ink px-8 py-3 text-sm tracking-wide transition-all duration-300 hover:bg-brand-light hover:shadow-lg hover:-translate-y-0.5"
          >
            Shop Cookware
          </Link>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-28 grid md:grid-cols-2 gap-12 md:gap-20 items-center">
          <FadeIn>
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm shadow-xl">
              <Image
                src="/home/gold-casserole-lifestyle.png"
                alt="Hammered gold casserole with lid, styled on a marble counter with fresh hydrangeas and olive branches"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </FadeIn>
          <FadeIn delayMs={120}>
            <p className="text-brand-dark text-xs tracking-[0.3em] uppercase mb-4">
              The Signature Piece
            </p>
            <h2 className="font-serif text-3xl md:text-4xl leading-tight mb-6">
              Hammered Gold Casserole
            </h2>
            <p className="text-ink-soft mb-8 max-w-md">
              Hand-hammered texture, a warm gold finish, and sculpted handles
              beneath a domed lid — the piece that turns a weeknight dinner
              into a table worth lingering at.
            </p>
            <Link
              href="/products/hammered-gold-casserole"
              className="inline-block bg-brand-dark text-paper px-8 py-3 text-sm tracking-wide transition-all duration-300 hover:bg-brand hover:shadow-lg hover:-translate-y-0.5"
            >
              Shop the Gold Casserole
            </Link>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <FadeIn>
          <h2 className="font-serif text-2xl text-center mb-12">
            Shop by Category
          </h2>
        </FadeIn>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {collections.map((collection, i) => (
            <FadeIn key={collection.handle} delayMs={i * 60}>
              <Link
                href={`/collections/${collection.handle}`}
                className="group border border-line rounded-sm p-6 flex flex-col items-center text-center gap-2 transition-all duration-300 hover:border-brand hover:shadow-sm hover:-translate-y-0.5"
              >
                <span className="text-sm text-ink group-hover:text-brand-dark transition-colors">
                  {collection.title}
                </span>
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <FadeIn>
          <div className="flex items-end justify-between mb-10">
            <h2 className="font-serif text-2xl">Featured</h2>
            <Link
              href="/collections/cookware"
              className="text-sm text-ink-soft hover:text-ink underline"
            >
              Shop all Cookware
            </Link>
          </div>
        </FadeIn>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {featured.map((product, i) => (
            <FadeIn key={product.id} delayMs={i * 60}>
              <ProductCard product={product} />
            </FadeIn>
          ))}
        </div>
      </section>

      <section className="bg-paper-dim">
        <FadeIn className="mx-auto max-w-3xl px-6 py-20 text-center block">
          <h2 className="font-serif text-2xl mb-4">Holiday &amp; Hostess Gifts, considered</h2>
          <p className="text-ink-soft">
            Serving pieces and gifts for the season of gathering — from
            bakhoor burners to dessert stands built for a full table.
          </p>
          <Link
            href="/collections/holiday-hostess-gifts"
            className="inline-block mt-8 border border-brand px-8 py-3 text-sm tracking-wide transition-all duration-300 hover:bg-brand hover:text-paper hover:-translate-y-0.5"
          >
            Shop Holiday &amp; Hostess Gifts
          </Link>
          {holidayGuides.length > 0 && (
            <p className="mt-4">
              <Link href={`/guides/${holidayGuides[0].slug}`} className="text-sm text-brand-dark underline">
                Read our styling guide: {holidayGuides[0].title}
              </Link>
            </p>
          )}
        </FadeIn>
      </section>
    </div>
  );
}
