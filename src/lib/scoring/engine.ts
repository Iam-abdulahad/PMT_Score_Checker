import { pmtInputSchema, scoringConfigSchema, type ScoringConfig } from "./schema";
import type { ScoreResult, ScoreStatus } from "./types";

export class ConfigValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigValidationError";
  }
}

export class InputValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputValidationError";
  }
}

function getNestedValue(input: Record<string, unknown>, field: string): unknown {
  return field.split(".").reduce<unknown>((value, key) => {
    if (typeof value === "object" && value !== null && key in value) {
      return (value as Record<string, unknown>)[key];
    }
    return undefined;
  }, input);
}

function parseLiteral(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  const unquoted = trimmed.replace(/^['"]|['"]$/g, "");
  return unquoted;
}

function evaluateExpression(input: Record<string, unknown>, expression: string): boolean {
  const match = /^([A-Za-z][A-Za-z0-9_.]*)\s*(===|==|!=)\s*(.+)$/.exec(expression.trim());
  if (!match) throw new ConfigValidationError(`Unsupported exclusion expression: ${expression}`);

  const [, field, operator, rawLiteral] = match;
  const actual = getNestedValue(input, field);
  const expected = parseLiteral(rawLiteral);

  if (operator === "!=") return actual !== expected;
  return actual === expected;
}

function indicatorMax(indicator: ScoringConfig["indicators"][number]): number {
  if (indicator.type === "bracket") {
    return indicator.brackets!.reduce((max, bracket) => Math.max(max, bracket.points), 0);
  }
  if (indicator.type === "single") {
    return indicator.options!.reduce((max, option) => Math.max(max, option.points), 0);
  }
  if (indicator.type === "multi") {
    const sum = indicator.options!.reduce((total, option) => total + Math.max(0, option.points), 0);
    if (indicator.multiMode === "max") {
      return indicator.options!.reduce((max, option) => Math.max(max, option.points), 0);
    }
    return indicator.cap === undefined ? sum : Math.min(sum, indicator.cap);
  }
  return indicator.cap ?? 0;
}

function scoreIndicator(
  input: Record<string, unknown>,
  indicator: ScoringConfig["indicators"][number],
): { points: number; optionId?: string } {
  const value = getNestedValue(input, indicator.id);

  if (indicator.type === "single") {
    const normalizedValue = typeof value === "boolean" ? String(value) : value;
    const option = indicator.options!.find((candidate) => candidate.id === normalizedValue);
    return { points: option?.points ?? 0, optionId: typeof normalizedValue === "string" ? normalizedValue : undefined };
  }

  if (indicator.type === "multi") {
    if (!Array.isArray(value)) return { points: 0 };
    const selected = indicator.options!.filter((option) => value.includes(option.id));
    if (indicator.multiMode === "max") {
      const max = selected.reduce((highest, option) => Math.max(highest, option.points), 0);
      return { points: indicator.cap === undefined ? max : Math.min(max, indicator.cap), optionId: selected.map((option) => option.id).join(",") || undefined };
    }
    const sum = selected.reduce((total, option) => total + option.points, 0);
    return { points: indicator.cap === undefined ? sum : Math.min(sum, indicator.cap), optionId: selected.map((option) => option.id).join(",") || undefined };
  }

  if (indicator.type === "bracket") {
    if (typeof value !== "number") return { points: 0 };
    const bracket = indicator.brackets!.find((candidate) =>
      value >= candidate.min && (candidate.max === null || value <= candidate.max),
    );
    return { points: bracket?.points ?? 0 };
  }

  return { points: 0 };
}

function statusFor(total: number, threshold: ScoringConfig["threshold"]): ScoreStatus {
  const within = threshold.comparator === "lte" ? total <= threshold.value : total < threshold.value;
  if (!within) {
    const nearDistance = Math.abs(total - threshold.value);
    const margin = threshold.value * threshold.nearMarginPct;
    return nearDistance <= margin ? "near" : "above";
  }

  const distance = threshold.value - total;
  const margin = threshold.value * threshold.nearMarginPct;
  return distance <= margin ? "near" : "within";
}

export function score(input: unknown, config: unknown): ScoreResult {
  const parsedConfig = scoringConfigSchema.safeParse(config);
  if (!parsedConfig.success) {
    throw new ConfigValidationError(parsedConfig.error.issues.map((issue) => issue.message).join("; "));
  }

  const parsedInput = pmtInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new InputValidationError(parsedInput.error.issues.map((issue) => issue.message).join("; "));
  }

  const validatedConfig = parsedConfig.data;
  const records = parsedInput.data as unknown as Record<string, unknown>;
  const categoryPoints = new Map(validatedConfig.categories.map((category) => [category.id, 0]));
  const lines: ScoreResult["lines"] = [];

  for (const indicator of validatedConfig.indicators) {
    const result = scoreIndicator(records, indicator);
    lines.push({ indicatorId: indicator.id, ...(result.optionId ? { optionId: result.optionId } : {}), points: result.points });
    categoryPoints.set(indicator.categoryId, categoryPoints.get(indicator.categoryId)! + result.points);
  }

  const byCategory = validatedConfig.categories.map((category) => ({
    id: category.id,
    points: categoryPoints.get(category.id)!,
    max: validatedConfig.indicators
      .filter((indicator) => indicator.categoryId === category.id)
      .reduce((total, indicator) => total + indicatorMax(indicator), 0),
  }));

  const total = byCategory.reduce((sum, category) => sum + category.points, 0);
  const exclusions = validatedConfig.exclusions.map((exclusion) => {
    const triggered = "field" in exclusion.check
      ? getNestedValue(records, exclusion.check.field) === exclusion.check.equals
      : evaluateExpression(records, exclusion.check.expr);
    return { id: exclusion.id, triggered };
  });

  return {
    total,
    threshold: validatedConfig.threshold.value,
    status: statusFor(total, validatedConfig.threshold),
    byCategory,
    lines,
    exclusions,
    config: {
      id: validatedConfig.id,
      version: validatedConfig.version,
      official: validatedConfig.official,
      updatedAt: validatedConfig.updatedAt,
    },
  };
}
