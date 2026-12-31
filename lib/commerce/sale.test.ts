import { describe, expect, it } from "vitest";
import { isOnSale, salePrice } from "./sale";

describe("isOnSale", () => {
  it("is true for a product outside the Olive Wood collection", () => {
    expect(isOnSale({ collectionHandles: ["cookware", "home-decor"] })).toBe(true);
  });

  it("is true for a product in the Olive Wood collection too", () => {
    expect(isOnSale({ collectionHandles: ["olive-wood", "home-decor"] })).toBe(true);
  });
});

describe("salePrice", () => {
  it("takes 20% off, rounded to the cent", () => {
    expect(salePrice({ amount: 100, currencyCode: "USD" })).toEqual({
      amount: 80,
      currencyCode: "USD",
    });
    expect(salePrice({ amount: 35, currencyCode: "USD" })).toEqual({
      amount: 28,
      currencyCode: "USD",
    });
    expect(salePrice({ amount: 45.5, currencyCode: "USD" })).toEqual({
      amount: 36.4,
      currencyCode: "USD",
    });
  });
});
