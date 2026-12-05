"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { primaryNav } from "@/lib/nav";
import { useCart } from "@/lib/cart/cart-context";

export function Header() {
  const { openCart, isOpen, totalQuantity } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur border-b border-line">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex items-center justify-between gap-6 h-20">
          <button
            className="md:hidden text-ink"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((v) => !v)}
          >
            ☰
          </button>

          <Link
            href="/"
            aria-label="Exception by K&amp;I — home"
            className="shrink-0 flex flex-col items-center"
          >
            <Image
              src="/logo.png"
              alt="Exception by K&amp;I"
              width={88}
              height={52}
              priority
              className="h-11 w-auto md:h-13"
            />
            <span className="text-[10px] md:text-xs tracking-[0.15em] uppercase text-brand-dark font-medium">
              USA
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 min-w-0" aria-label="Primary">
            <ul className="flex items-center gap-x-7 gap-y-1 flex-wrap justify-end">
              {primaryNav.map((item) =>
                item.children ? (
                  <li key={item.href} className="group relative">
                    <Link
                      href={item.href}
                      className="text-sm text-ink-soft hover:text-ink transition-colors py-2"
                    >
                      {item.title}
                    </Link>
                    <ul
                      className="absolute left-0 top-full min-w-[12rem] bg-paper border border-line shadow-lg py-2 opacity-0 invisible translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0"
                    >
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className="block px-4 py-2 text-sm text-ink-soft hover:text-ink hover:bg-paper-dim transition-colors"
                          >
                            {child.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-ink-soft hover:text-ink transition-colors"
                    >
                      {item.title}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-5 shrink-0">
            <Link href="/guides" className="hidden lg:block text-sm text-ink-soft hover:text-ink">
              Guides
            </Link>
            <Link href="/search" className="hidden sm:block text-sm text-ink-soft hover:text-ink">
              Search
            </Link>
            <Link href="/wishlist" className="hidden sm:block text-sm text-ink-soft hover:text-ink">
              Wishlist
            </Link>
            <button
              onClick={openCart}
              aria-label={`Open cart${totalQuantity > 0 ? `, ${totalQuantity} items` : ""}`}
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              aria-controls="cart-drawer"
              className="relative text-sm text-ink"
            >
              Cart
              {totalQuantity > 0 && (
                <span className="absolute -right-3 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] text-paper">
                  {totalQuantity}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav
          id="mobile-nav"
          aria-label="Primary"
          className="md:hidden pb-4"
          hidden={!mobileOpen}
        >
          <ul className="space-y-1">
            {primaryNav.map((item) =>
              item.children ? (
                <li key={item.href}>
                  <div className="flex items-center justify-between">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block py-2 text-sm text-ink-soft hover:text-ink"
                    >
                      {item.title}
                    </Link>
                    <button
                      onClick={() =>
                        setOpenMobileGroup((g) => (g === item.href ? null : item.href))
                      }
                      aria-label={`${openMobileGroup === item.href ? "Collapse" : "Expand"} ${item.title}`}
                      aria-expanded={openMobileGroup === item.href}
                      className="p-2 text-ink-soft"
                    >
                      {openMobileGroup === item.href ? "−" : "+"}
                    </button>
                  </div>
                  {openMobileGroup === item.href && (
                    <ul className="pl-4 pb-2 space-y-2">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={() => setMobileOpen(false)}
                            className="block text-sm text-ink-soft hover:text-ink"
                          >
                            {child.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-sm text-ink-soft hover:text-ink"
                  >
                    {item.title}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
