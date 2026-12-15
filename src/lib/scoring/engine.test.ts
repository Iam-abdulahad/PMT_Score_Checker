import { describe, expect, it } from "vitest";
import demoConfig from "./configs/demo-uncalibrated.json";
import fixtureA from "../../tests/fixtures/fixture-a.json";
import fixtureB from "../../tests/fixtures/fixture-b.json";
import {
  ConfigValidationError,
  InputValidationError,
  score,
} from "./engine";
import { pmtInputSchema, scoringConfigSchema } from "./schema";

const syntheticConfig = {
  id: "test-config",
  version: "1.0.0",
  official: false,
  updatedAt: "2026-12-15",
  source: { title: "Test" },
  scale: { min: 0, max: 100 },
  threshold: { value: 50, comparator: "lte" as const, nearMarginPct: 0.2 },
  categories: [{ id: "test", labelKey: "test.category" }],
  indicators: [
    {
      id: "head_edu", categoryId: "test", type: "single" as const,
      labelKey: "test.edu", options: [
        { id: "none", labelKey: "test.none", points: 40 },
        { id: "class_1_5", labelKey: "test.class1to5", points: 40 },
        { id: "above_12", labelKey: "test.above", points: 10 },
      ], required: true,
    },
  ],
  exclusions: [],
};

function validA() {
  return structuredClone(fixtureA);
}

describe("scoring engine", () => {
  it("validates the demo config and PmtInput schema", () => {
    expect(scoringConfigSchema.safeParse(demoConfig).success).toBe(true);
    expect(pmtInputSchema.safeParse(fixtureA).success).toBe(true);
  });

  it("scores both PII-free fixtures deterministically", () => {
    const firstA = score(validA(), demoConfig);
    const secondA = score(validA(), demoConfig);
    const resultB = score(structuredClone(fixtureB), demoConfig);

    expect(firstA).toEqual(secondA);
    expect(resultB.total).toBeGreaterThanOrEqual(0);
    expect(firstA.byCategory).toHaveLength(4);
    expect(firstA.lines.length).toBe(demoConfig.indicators.length);
    expect(firstA.config).toEqual({
      id: "demo-uncalibrated",
      version: "0.1.0",
      official: false,
      updatedAt: "2026-12-15",
    });
  });

  it("refuses invalid config and input", () => {
    expect(() => score(validA(), { ...demoConfig, threshold: null })).toThrow(ConfigValidationError);
    expect(() => score({ ...validA(), hh_size: 0 }, demoConfig)).toThrow(InputValidationError);
    expect(() => score({ ...validA(), hh_children: 99 }, demoConfig)).toThrow(InputValidationError);
  });

  it("uses within, near, and above status branches", () => {
    expect(score(validA(), { ...syntheticConfig, threshold: { value: 100, comparator: "lte", nearMarginPct: 0.2 } }).status).toBe("within");
    expect(score(validA(), { ...syntheticConfig, threshold: { value: 50, comparator: "lte", nearMarginPct: 0.2 } }).status).toBe("near");
    expect(score(validA(), { ...syntheticConfig, threshold: { value: 5, comparator: "lte", nearMarginPct: 0.1 } }).status).toBe("above");
  });

  it("supports lt comparator", () => {
    const config = { ...syntheticConfig, threshold: { value: 40, comparator: "lt", nearMarginPct: 0.2 } };
    expect(score(validA(), config).status).toBe("near");
  });

  it("supports bracket, number, cap, sum, and max indicator types", () => {
    const config = {
      ...syntheticConfig,
      indicators: [
        { id: "rooms_count", categoryId: "test", type: "bracket", labelKey: "test.rooms", brackets: [{ min: 1, max: 2, points: 20 }, { min: 3, max: null, points: 50 }], required: true },
        { id: "lpg_kg_month", categoryId: "test", type: "number", labelKey: "test.lpg", cap: 7, required: false },
        { id: "assets", categoryId: "test", type: "multi", labelKey: "test.assets", options: [{ id: "bed", labelKey: "test.bed", points: 12 }, { id: "mobile_phone", labelKey: "test.mobile", points: 20 }], multiMode: "sum", cap: 20, required: true },
        { id: "members", categoryId: "test", type: "multi", labelKey: "test.members", options: [{ id: "a", labelKey: "test.a", points: 9 }, { id: "b", labelKey: "test.b", points: 15 }], multiMode: "max", cap: 10, required: false },
        { id: "missing", categoryId: "test", type: "single", labelKey: "test.missing", options: [{ id: "a", labelKey: "test.a", points: 99 }], required: false },
      ],
    };

    const result = score(validA(), config);
    expect(result.lines).toContainEqual({ indicatorId: "rooms_count", points: 20 });
    expect(result.lines).toContainEqual({ indicatorId: "assets", optionId: "bed,mobile_phone", points: 20 });
    expect(result.lines).toContainEqual({ indicatorId: "members", points: 0 });
    expect(result.lines).toContainEqual({ indicatorId: "missing", points: 0 });
  });

  it("supports max mode without a cap and handles non-array/missing bracket values", () => {
    const config = {
      ...syntheticConfig,
      indicators: [
        { id: "rooms_count", categoryId: "test", type: "bracket", labelKey: "test.rooms", brackets: [{ min: 100, max: null, points: 40 }], required: false },
        { id: "unknown", categoryId: "test", type: "multi", labelKey: "test.unknown", options: [{ id: "a", labelKey: "test.a", points: 8 }], multiMode: "sum", required: false },
        { id: "assets", categoryId: "test", type: "multi", labelKey: "test.assets", options: [{ id: "bed", labelKey: "test.bed", points: 8 }, { id: "mobile_phone", labelKey: "test.mobile", points: 15 }], multiMode: "max", required: false },
        { id: "missing_number", categoryId: "test", type: "bracket", labelKey: "test.number", brackets: [{ min: 100, max: null, points: 50 }], required: false },
      ],
    };

    const input = { ...validA(), unknown: null } as unknown;
    const result = score(input, config);
    expect(result.lines).toContainEqual({ indicatorId: "assets", optionId: "bed,mobile_phone", points: 15 });
  });

  it("evaluates equals and expression exclusions", () => {
    const config = {
      ...syntheticConfig,
      exclusions: [
        { id: "dining", labelKey: "test.dining", check: { field: "separate_dining", equals: false } },
        { id: "size", labelKey: "test.size", check: { expr: "hh_size == 5" } },
        { id: "different", labelKey: "test.different", check: { expr: "hh_size != 6" } },
      ],
    };

    expect(score(validA(), config).exclusions).toEqual([
      { id: "dining", triggered: true },
      { id: "size", triggered: true },
      { id: "different", triggered: true },
    ]);
  });

  it("normalizes boolean option IDs and rejects unsupported exclusions", () => {
    const booleanConfig = {
      ...syntheticConfig,
      indicators: [{ id: "remittance_2y", categoryId: "test", type: "single", labelKey: "test.remittance", options: [{ id: "true", labelKey: "test.yes", points: 12 }, { id: "false", labelKey: "test.no", points: 30 }], required: true }],
    };
    expect(score(validA(), booleanConfig).lines).toContainEqual({ indicatorId: "remittance_2y", optionId: "false", points: 30 });

    const badExpression = { ...syntheticConfig, exclusions: [{ id: "bad", labelKey: "test.bad", check: { expr: "invalid expression" } }] };
    expect(() => score(validA(), badExpression)).toThrow(ConfigValidationError);
  });

  it("rejects missing indicator options/brackets and unknown category IDs", () => {
    expect(scoringConfigSchema.safeParse({
      ...syntheticConfig,
      indicators: [{ id: "head_edu", categoryId: "test", type: "single", labelKey: "test", required: true }],
    }).success).toBe(false);

    expect(scoringConfigSchema.safeParse({
      ...syntheticConfig,
      indicators: [{ id: "assets", categoryId: "test", type: "multi", labelKey: "test", required: true }],
    }).success).toBe(false);

    expect(scoringConfigSchema.safeParse({
      ...syntheticConfig,
      indicators: [{ id: "rooms_count", categoryId: "test", type: "bracket", labelKey: "test", required: true }],
    }).success).toBe(false);

    expect(scoringConfigSchema.safeParse({
      ...syntheticConfig,
      indicators: [{ id: "head_edu", categoryId: "unknown", type: "single", labelKey: "test", options: [{ id: "none", labelKey: "test", points: 1 }], required: true }],
    }).success).toBe(false);
  });

  it("supports regional config and boolean, numeric, string, nested expressions", () => {
    const withRegional = {
      ...syntheticConfig,
      regional: { key: "division" as const, adjustments: { dhaka: 10 } },
      indicators: [{ id: "head_edu", categoryId: "test", type: "single" as const, labelKey: "test", options: [{ id: "class_1_5", labelKey: "test", points: 40 }], required: true }],
      exclusions: [
        { id: "boolean", labelKey: "test", check: { expr: "separate_dining === false" } },
        { id: "number", labelKey: "test", check: { expr: "hh_size == 5" } },
        { id: "string", labelKey: "test", check: { expr: 'head_age_band == "18-40"' } },
        { id: "nested", labelKey: "test", check: { expr: "missing.value === true" } },
      ],
    };

    const input = { ...validA(), members: [{ age: 30, sex: "male" as const, education: "none", occupation: "none", annual_income_bdt: 0, govt_employee: false, disability: false, student: false }] };
    expect(scoringConfigSchema.safeParse(withRegional).success).toBe(true);
    expect(score(input, withRegional).exclusions).toEqual([
      { id: "boolean", triggered: true },
      { id: "number", triggered: true },
      { id: "string", triggered: true },
      { id: "nested", triggered: false },
    ]);
  });

  it("covers number fallback and uncapped multi-select fallthrough branches", () => {
    const config = {
      ...syntheticConfig,
      indicators: [
        { id: "lpg_kg_month", categoryId: "test", type: "number" as const, labelKey: "test.lpg", required: false },
        { id: "assets", categoryId: "test", type: "multi" as const, labelKey: "test.assets", options: [{ id: "bed", labelKey: "test.bed", points: 8 }], multiMode: "sum" as const, required: false },
        { id: "unknown_assets", categoryId: "test", type: "multi" as const, labelKey: "test.assets", options: [{ id: "bed", labelKey: "test.bed", points: 8 }], multiMode: "max" as const, required: false },
        { id: "assets", categoryId: "test", type: "multi" as const, labelKey: "test.assets", options: [{ id: "bed", labelKey: "test.bed", points: 8 }, { id: "mobile_phone", labelKey: "test.mobile", points: 15 }], multiMode: "max" as const, cap: 10, required: false },
      ],
    };

    const result = score(validA(), config);
    expect(result.lines).toContainEqual({ indicatorId: "lpg_kg_month", points: 0 });
    expect(result.lines).toContainEqual({ indicatorId: "assets", optionId: "bed", points: 8 });
    expect(result.lines).toContainEqual({ indicatorId: "unknown_assets", points: 0 });

    const emptyResult = score({ ...validA(), assets: [] }, config);
    expect(emptyResult.lines).toContainEqual({ indicatorId: "assets", points: 0 });
  });

  it("changing one answer changes only that indicator line", () => {
    const before = score(validA(), demoConfig);
    const changed = { ...validA(), wall_material: "brick_cement" as const };
    const after = score(changed, demoConfig);

    const changedLines = after.lines.filter((line, index) => line.points !== before.lines[index]?.points);
    expect(changedLines.map((line) => line.indicatorId)).toEqual(["wall_material"]);
  });
});
