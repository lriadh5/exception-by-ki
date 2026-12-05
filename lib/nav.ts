// Mirrors the live Shopify collection handles (store: 51dei5-bb.myshopify.com).
// Update here if collections are renamed/added/removed in Shopify — this
// drives both the header nav and the footer "Shop" column.
export interface NavLink {
  title: string;
  href: string;
}

export interface NavGroup extends NavLink {
  children?: NavLink[];
}

export const primaryNav: NavGroup[] = [
  { title: "Shop All", href: "/shop-all" },
  {
    title: "Home Décor",
    href: "/collections/home-decor",
    children: [
      { title: "Home Décor", href: "/collections/home-decor" },
      { title: "Pillows & Textiles", href: "/collections/pillows-textiles" },
    ],
  },
  {
    title: "Cookware & Serveware",
    href: "/collections/cookware",
    children: [
      { title: "Cookware", href: "/collections/cookware" },
      { title: "Olive Wood", href: "/collections/olive-wood" },
    ],
  },
  {
    title: "Hosting & Entertaining",
    href: "/collections/holiday-hostess-gifts",
    children: [
      { title: "Holiday & Hostess Gifts", href: "/collections/holiday-hostess-gifts" },
      { title: "Gold Blossom Collection", href: "/collections/gold-blossom-collection" },
      { title: "Silver Blossom Collection", href: "/collections/silver-blossom-collection" },
    ],
  },
];
