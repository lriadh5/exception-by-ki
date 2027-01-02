import { describe, expect, it } from "vitest";
import { parseProductDescription, structuredDescription } from "./description";

describe("parseProductDescription", () => {
  it("splits intro and h3 sections, keeping bullet lists intact", () => {
    const result = parseProductDescription(
      "<p>A hammered pot with a domed lid.</p>" +
        "<h3>Key features</h3><ul><li>Hand-hammered</li><li>Matching lid</li></ul>" +
        "<h3>Materials</h3><p>Stainless steel.</p>" +
        "<h3>Care</h3><p>Hand wash.</p>"
    );
    expect(result.introHtml).toBe("<p>A hammered pot with a domed lid.</p>");
    expect(result.sections).toEqual([
      { heading: "Key features", html: "<ul><li>Hand-hammered</li><li>Matching lid</li></ul>" },
      { heading: "Materials", html: "<p>Stainless steel.</p>" },
      { heading: "Care", html: "<p>Hand wash.</p>" },
    ]);
    expect(result.dimensions).toBeUndefined();
  });

  it("extracts a real Dimensions section into dimensions and omits it from sections", () => {
    const result = parseProductDescription(
      "<h3>Dimensions</h3><p>Diameter : 13 inches</p><p>Height : 10 inches</p>" +
        "<h3>Care</h3><p>Wipe clean.</p>"
    );
    expect(result.dimensions).toBe("Diameter : 13 inches Height : 10 inches");
    expect(result.sections.map((s) => s.heading)).toEqual(["Care"]);
  });

  it("hides a Dimensions section that is only TBD", () => {
    const result = parseProductDescription("<h3>Dimensions</h3><p>TBD</p>");
    expect(result.dimensions).toBeUndefined();
    expect(result.sections).toEqual([]);
  });

  it("drops any other section that is entirely TBD", () => {
    const result = parseProductDescription(
      "<h3>Materials</h3><p>TBD</p><h3>Care</h3><p>Wipe clean.</p>"
    );
    expect(result.sections).toEqual([{ heading: "Care", html: "<p>Wipe clean.</p>" }]);
  });

  it("strips a TBD-only parenthetical from otherwise real content", () => {
    const result = parseProductDescription(
      "<h3>Materials</h3><p>Stainless steel tiers and base; gold-tone blossom stem (plating type TBD).</p>"
    );
    expect(result.sections[0].html).toBe(
      "<p>Stainless steel tiers and base; gold-tone blossom stem.</p>"
    );
  });

  it("drops a TBD-only sentence within an otherwise real paragraph", () => {
    const result = parseProductDescription(
      "<h3>What's included</h3><p>1 footed bowl, 1 lidded canister. Small tray in photos: TBD.</p>"
    );
    expect(result.sections[0].html).toBe("<p>1 footed bowl, 1 lidded canister.</p>");
  });

  it("recognizes a 'Product dimensions :' paragraph marker when there is no h3", () => {
    const result = parseProductDescription(
      "<p>A set of two trays.</p>" +
        "<p>Product dimensions : </p>" +
        "<p>Large tray : 16 * 10 inches</p>" +
        "<p>small tray : 14 * 8 inches</p>"
    );
    expect(result.introHtml).toBe("<p>A set of two trays.</p>");
    expect(result.dimensions).toBe("Large tray : 16 * 10 inches small tray : 14 * 8 inches");
    expect(result.sections).toEqual([]);
  });

  it("strips disallowed tags/attributes (e.g. stray inline styles)", () => {
    const result = parseProductDescription(
      '<p><span style="font-size: 1rem;">Hello</span></p>'
    );
    expect(result.introHtml).toBe("<p>Hello</p>");
  });

  it("never runs one block straight into the next once a section has more than one", () => {
    const result = parseProductDescription(
      "<h3>Care</h3><p>Hand wash only.</p><p>Do not bleach.</p>"
    );
    expect(result.sections[0].html).toBe("<p>Hand wash only.</p> <p>Do not bleach.</p>");
  });
});

describe("structuredDescription", () => {
  // structuredDescription() takes the Product shape (descriptionIntroHtml/
  // descriptionSections), while parseProductDescription() returns
  // ParsedDescription (introHtml/sections) — same data, field names the
  // product mapper (lib/shopify/map.ts) renames in between.
  function asProduct(parsed: ReturnType<typeof parseProductDescription>) {
    return {
      descriptionIntroHtml: parsed.introHtml,
      descriptionSections: parsed.sections,
      dimensions: parsed.dimensions,
    };
  }

  it("flattens intro, section headings/text, and dimensions into one string with no run-together words", () => {
    const parsed = parseProductDescription(
      "<p>A hand-hammered pot with a domed lid.</p>" +
        "<h3>What it is</h3><p>A versatile serving piece for everyday meals.</p>" +
        "<h3>Dimensions</h3><p>Diameter : 13 inches</p>" +
        "<h3>Care</h3><p>Hand wash.</p>"
    );
    const text = structuredDescription(asProduct(parsed));

    expect(text).toBe(
      "A hand-hammered pot with a domed lid. What it is. A versatile serving piece for everyday meals. " +
        "Care. Hand wash. Dimensions: Diameter : 13 inches."
    );
    // The bug this guards against: "What it isA versatile..." with no
    // space/punctuation between the heading and the text that follows it.
    expect(text).not.toMatch(/[a-z](?=[A-Z])/); // no lowercase letter directly followed by an uppercase one
  });

  it("never runs a bold inline pseudo-heading into the text after a stripped <br> (e.g. '<strong>What it is</strong><br>A decorative...')", () => {
    const parsed = parseProductDescription(
      "<p><strong>What it is</strong><br>A decorative incense set for the home.</p>"
    );
    const text = structuredDescription(asProduct(parsed));
    expect(text).toBe("What it is A decorative incense set for the home.");
    expect(text).not.toMatch(/[a-z](?=[A-Z])/);
  });

  it("never contains TBD when the source has an all-TBD section", () => {
    const parsed = parseProductDescription(
      "<p>A set of two trays.</p>" +
        "<h3>Materials</h3><p>TBD</p>" +
        "<h3>Care</h3><p>Wipe clean.</p>"
    );
    const text = structuredDescription(asProduct(parsed));
    expect(text).not.toMatch(/\bTBD\b/i);
    expect(text).toBe("A set of two trays. Care. Wipe clean.");
  });

  it("never contains TBD when the source has a '(... TBD)' aside", () => {
    const parsed = parseProductDescription(
      "<h3>Materials</h3><p>Stainless steel tiers and base; gold-tone blossom stem (plating type TBD).</p>"
    );
    const text = structuredDescription(asProduct(parsed));
    expect(text).not.toMatch(/\bTBD\b/i);
    expect(text).toBe("Materials. Stainless steel tiers and base; gold-tone blossom stem.");
  });

  it("returns an empty string (for the caller to fall back on) when there's no real content at all", () => {
    const parsed = parseProductDescription("<h3>Materials</h3><p>TBD</p>");
    expect(structuredDescription(asProduct(parsed))).toBe("");
  });

  it("decodes HTML entities exactly once instead of leaving them escaped for a caller to double-escape", () => {
    const parsed = parseProductDescription(
      "<h3>Care</h3><p>Hand wash &amp; dry immediately &mdash; don&rsquo;t soak it.</p>"
    );
    const text = structuredDescription(asProduct(parsed));
    expect(text).toContain("Hand wash & dry immediately — don’t soak it.");
    expect(text).not.toContain("&amp;");
  });
});
