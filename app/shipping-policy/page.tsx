import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Shipping rates, timelines, and regions for Awla Home Decor.",
  alternates: { canonical: "/shipping-policy" },
};

export default function ShippingPolicyPage() {
  return (
    <LegalPage title="Shipping Policy" updated="December 30, 2026">
      <p>We ship within the United States only.</p>
      <h2>Processing time</h2>
      <p>Orders are processed in 1 to 2 business days.</p>
      <h2>Standard shipping</h2>
      <p>$8, delivered in 3 to 7 business days. Free on orders of $70 or more.</p>
      <h2>Express shipping</h2>
      <p>$15, delivered in 1 to 3 business days.</p>
      <h2>Order tracking</h2>
      <p>Tracking is emailed when your order ships.</p>
      <h2>Questions</h2>
      <p>
        Email <a href="mailto:awlahomedecor@gmail.com">awlahomedecor@gmail.com</a>.
      </p>
    </LegalPage>
  );
}
