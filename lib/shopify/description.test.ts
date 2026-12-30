import { describe, expect, it } from "vitest";
import { parseProductDescription } from "./description";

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
});
