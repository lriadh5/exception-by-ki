import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "About Us",
  description: "The story behind Awla Home Decor.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <LegalPage title="About Awla Home Decor">
      <p>
        Awla Home Decor makes cookware, kitchen accessories, and home décor built to be kept
        — not replaced. We favor honest materials (olive wood, stainless steel, ceramic, glass,
        with brass accents on a few pieces) and construction that holds up to daily use, from an
        everyday serving board to the pieces that come out for holiday hosting.
      </p>
      <h2>What we make</h2>
      <p>
        Our catalog spans everyday cookware, the small accessories that finish a kitchen, home
        décor for the rooms beyond it, Holiday &amp; Hostess Gifts, and curated gift sets —
        with new categories added as the collection grows.
      </p>
      <h2>Company details</h2>
      <p>Awla Home Decor is operated by Northgate Trading LLC, Chantilly, VA.</p>
    </LegalPage>
  );
}
