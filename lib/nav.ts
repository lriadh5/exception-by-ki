// Mirrors the live Shopify collection handles (store: 51dei5-bb.myshopify.com).
// Update here if collections are renamed/added/removed in Shopify — this
// drives both the header nav and the footer "Shop" column.
export interface NavLink {
  title: string;
  href: string;
}

export const primaryNav: NavLink[] = [
  { title: "Shop All", href: "/shop-all" },
  { title: "Home Décor", href: "/collections/home-decor" },
  { title: "Cookware & Serveware", href: "/collections/cookware" },
  { title: "Hosting & Entertaining", href: "/collections/holiday-hostess-gifts" },
];
