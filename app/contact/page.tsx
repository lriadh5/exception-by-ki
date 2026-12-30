import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Awla Home Decor.",
};

export default function ContactPage() {
  return (
    <LegalPage title="Contact Us">
      <p>
        Have a question about an order, a product, or anything else? Reach us any of the ways
        below and we&apos;ll get back to you.
      </p>
      <h2>Northgate Trading LLC, doing business as Awla Home Decor</h2>
      <p>
        <a href="mailto:awlahomedecor@gmail.com">awlahomedecor@gmail.com</a>
      </p>
      <p>
        <a href="tel:+12028177226">202-817-7226</a>
      </p>
      <p>We reply within 1 business day, Monday to Friday.</p>
    </LegalPage>
  );
}
