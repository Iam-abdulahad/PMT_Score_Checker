import { describe, expect, it } from "vitest";
import bn from "../../messages/bn.json";
import en from "../../messages/en.json";

function keys(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object") return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("message catalogs", () => {
  it("has matching bn and en keys", () => {
    expect(keys(bn).sort()).toEqual(keys(en).sort());
  });

  it("keeps the mandatory disclaimer in both locales", () => {
    expect(bn.common.disclaimer.length).toBeGreaterThan(20);
    expect(en.common.disclaimer.length).toBeGreaterThan(20);
  });
});
