import Link from "next/link";
import Image from "next/image";
import { getFeaturedProducts } from "@/lib/shopify/client";
import { getGuidesForCollection } from "@/lib/content/client";
import { ProductCard } from "@/components/commerce/ProductCard";
import { FadeIn } from "@/components/ui/FadeIn";
import { TrustBadges } from "@/components/marketing/TrustBadges";
import { primaryNav } from "@/lib/nav";

const shopByCategory = primaryNav.filter((item) => item.href !== "/shop-all");

export default async function HomePage() {
  const [featured, holidayGuides] = await Promise.all([
    getFeaturedProducts(4),
    getGuidesForCollection("holiday-hostess-gifts"),
  ]);

  return (
    <div>
      <FadeIn>
        <div className="relative w-full flex flex-col md:flex-row md:h-[70vh]">
          <div className="relative z-10 bg-brand-dark text-paper px-8 py-16 md:py-0 md:w-[42%] flex flex-col justify-center gap-5">
            <div>
              <p className="font-serif italic text-2xl text-paper leading-none">Exception</p>
              <p className="text-xs tracking-[0.2em] uppercase text-paper/70 mt-1">
                by K&amp;I
              </p>
              <p className="text-[10px] tracking-[0.3em] uppercase text-paper/50 mt-1">USA</p>
            </div>
            <div className="w-10 border-t border-brand-light/60" />
            <h2 className="font-serif text-3xl md:text-4xl leading-tight max-w-xs">
              The Art of Beautiful Living
            </h2>
            <p className="text-paper/70 max-w-xs">
              Elegant cookware. Timeless serving pieces. Beautiful living.
            </p>
            <Link
              href="/products/hammered-gold-casserole"
              className="inline-flex items-center gap-2 self-start bg-paper text-ink px-7 py-3 text-sm font-medium tracking-[0.1em] uppercase transition-all duration-300 hover:bg-brand-light hover:shadow-lg"
            >
              Shop Now <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          <div className="relative w-full h-[55vh] md:h-auto md:w-[58%]">
            <Image
              src="/home/gold-casserole-lifestyle.png"
              alt="Hammered gold casserole with lid, styled on a marble counter with fresh hydrangeas and olive branches"
              fill
              sizes="(min-width: 768px) 58vw, 100vw"
              className="object-cover object-[center_62%]"
              priority
            />
          </div>
        </div>
      </FadeIn>

      <TrustBadges />

      <section className="mx-auto max-w-7xl px-6 py-20">
        <FadeIn>
          <h2 className="font-serif text-2xl text-center mb-12">
            Shop by Category
          </h2>
        </FadeIn>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {shopByCategory.map((category, i) => (
            <FadeIn key={category.href} delayMs={i * 60}>
              <Link
                href={category.href}
                className="group border border-line rounded-sm p-8 flex flex-col items-center text-center gap-2 transition-all duration-300 hover:border-brand hover:shadow-sm hover:-translate-y-0.5"
              >
                <span className="text-sm text-ink group-hover:text-brand-dark transition-colors">
                  {category.title}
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
