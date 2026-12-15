import { describe, expect, it } from "vitest";
import { detectCorruption, parseAnchoredText } from "./anchor-parser";
import { mapImportedValue, normalizeBangla } from "./dictionary";
import { stripIdentifiers } from "./strip-pii";

describe("import normalizer", () => {
  it("normalizes legacy and composed Bangla text", () => {
    expect(normalizeBangla("  কাদা   ")).toBe("কাদা");
    expect(mapImportedValue("হ্যাঁ")).toEqual({ value: "true", confidence: "high" });
  });

  it("detects blank and corrupted text", () => {
    expect(detectCorruption("   ")).toBe(true);
    expect(detectCorruption("ববহার □ information")).toBe(true);
  });

  it("returns blank or low-confidence anchored results without identifiers", () => {
    expect(parseAnchoredText("no PMT template fields").blank).toBe(true);

    const result = parseAnchoredText("দেয়ালের উপাদান: কাদা\nপরিবারের সদস্য সংখ্যা: 5");
    expect(result.fields.length).toBeGreaterThan(0);
    expect(stripIdentifiers([
      { fieldId: "wall_material", value: "mud" },
      { fieldId: "name", value: "forbidden" },
      { fieldId: "nid", value: "forbidden" },
    ])).toEqual([{ fieldId: "wall_material", value: "mud" }]);
  });
});
