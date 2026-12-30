import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Care Guides",
  description: "How to care for olive wood, stainless steel, ceramic, and glass pieces.",
  alternates: { canonical: "/care-guides" },
};

const guides = [
  {
    material: "Olive Wood",
    tips: [
      "Hand wash with warm water and mild soap; never soak or put in the dishwasher.",
      "Dry immediately with a towel, then let it air dry fully upright.",
      "Rub occasionally with food-safe mineral oil to keep the wood from drying out.",
    ],
  },
  {
    material: "Stainless Steel & Metal",
    tips: [
      "Hand wash and dry immediately — standing water can spot or dull the finish.",
      "A light polish restores shine if it dulls over time.",
      "Avoid abrasive cleaners on hammered or plated finishes.",
    ],
  },
  {
    material: "Ceramic & Glass",
    tips: [
      "Hand wash with warm, soapy water.",
      "Avoid sudden temperature changes, which can crack glazed or glass pieces.",
    ],
  },
  {
    material: "Cotton & Velvet Textiles",
    tips: [
      "Spot clean when possible; check the specific product's Care section before machine washing.",
      "Avoid high heat when drying.",
    ],
  },
];

export default function CareGuidesPage() {
  return (
    <LegalPage title="Care Guides">
      <p>General guidance by material — always check the Care section on the specific product first.</p>
      {guides.map((g) => (
        <div key={g.material}>
          <h2>{g.material}</h2>
          <ul>
            {g.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      ))}
    </LegalPage>
  );
}
