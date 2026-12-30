import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers to common questions about Awla Home Decor.",
  alternates: { canonical: "/faq" },
};

const faqs = [
  {
    q: "What materials do you use?",
    a: "Olive wood, stainless steel, ceramic, and glass make up most of the collection, with brass accents and cotton or velvet textiles on a few pieces — see each product's description for specifics.",
  },
  {
    q: "Do you ship internationally?",
    a: "We currently ship within the United States only. Standard shipping is $8 (free on orders of $70 or more) and Express is $15 — see the Shipping Policy page for details.",
  },
  {
    q: "What's your return policy?",
    a: "See the Returns & Refunds page for the current policy.",
  },
  {
    q: "How do I care for olive wood pieces?",
    a: "See the Care Guides page, and the Care section on each individual product.",
  },
];

export default function FaqPage() {
  return (
    <LegalPage title="Frequently Asked Questions">
      {faqs.map((item) => (
        <div key={item.q}>
          <h2>{item.q}</h2>
          <p>{item.a}</p>
        </div>
      ))}
    </LegalPage>
  );
}
