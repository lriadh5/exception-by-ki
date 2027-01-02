import { describe, expect, it } from "vitest";
import { numericId } from "./gid";

describe("numericId", () => {
  it("extracts the trailing numeric id from a Shopify GID", () => {
    expect(numericId("gid://shopify/ProductVariant/123456789")).toBe("123456789");
    expect(numericId("gid://shopify/Product/42")).toBe("42");
  });

  it("returns the input unchanged when there's no trailing numeric id", () => {
    expect(numericId("gid://mock/Variant/1-10qt-brushed")).toBe("gid://mock/Variant/1-10qt-brushed");
  });
});
