import { z } from "zod";

export const pmtInputSchema = z.object({
  hh_size: z.number().int().min(1).max(20),
  hh_children: z.number().int().min(0).max(20),
  head_age_band: z.enum(["<18", "18-40", "41-60", "60+"]),
  head_edu: z.enum(["none", "class_1_5", "class_6_12", "above_12"]),
  spouse_edu: z.enum(["none", "class_1_5", "class_6_12", "above_12", "no_spouse"]),
  labour_type: z.enum(["agri_labour", "non_agri_labour", "none"]),
  land_owned: z.enum(["none", "lt_0_5_acre", "0_5_to_1", "gt_1"]),
  remittance_2y: z.boolean(),
  wall_material: z.enum(["mud", "tin_bamboo_wood_mixed", "brick_cement", "other"]),
  floor_material: z.enum(["mud", "brick_cement", "other"]),
  roof_material: z.enum(["tin_wood", "concrete", "straw_leaf", "other"]),
  rooms_count: z.number().int().min(1).max(10),
  separate_dining: z.boolean(),
  separate_kitchen: z.boolean(),
  water_source: z.enum(["tubewell", "tap", "other"]),
  toilet_type: z.enum(["pit_hole", "sanitary", "open", "other"]),
  assets: z.array(z.string()).default([]),
  location_type: z.enum(["union_village", "upazila_town", "city_corporation", "other"]),
  cooking_fuel: z.enum(["straw_leaf_husk", "wood", "lpg", "electric", "other"]),
  lpg_kg_month: z.number().int().min(0).max(50),
  electricity_source: z.enum(["national_grid", "solar", "none"]),
  tenure_type: z.enum(["owned", "khas_govt_land", "free_rent", "rented"]),
  ethnic_minority: z.boolean(),
  diesel_kg_month: z.number().int().min(0).max(200),
  members: z.array(z.object({
    age: z.number().int().min(0).max(120),
    sex: z.enum(["male", "female", "third_gender"]),
    education: z.string(),
    occupation: z.string(),
    annual_income_bdt: z.number().int().min(0),
    govt_employee: z.boolean(),
    disability: z.boolean(),
    student: z.boolean(),
  })).max(20).optional(),
}).refine((input) => input.hh_children <= input.hh_size, {
  message: "hh_children must not exceed hh_size",
  path: ["hh_children"],
}).refine((input) => !input.members || input.members.length <= input.hh_size, {
  message: "members must not exceed hh_size",
  path: ["members"],
});

const indicatorSchema = z.object({
  id: z.string().min(1),
  categoryId: z.string().min(1),
  type: z.enum(["single", "multi", "number", "bracket"]),
  labelKey: z.string().min(1),
  options: z.array(z.object({
    id: z.string().min(1),
    labelKey: z.string().min(1),
    points: z.number().finite(),
  })).optional(),
  brackets: z.array(z.object({
    min: z.number().finite(),
    max: z.number().finite().nullable(),
    points: z.number().finite(),
  })).optional(),
  multiMode: z.enum(["sum", "max"]).optional(),
  cap: z.number().finite().optional(),
  required: z.boolean(),
}).refine((indicator) => indicator.type === "single" ? Boolean(indicator.options?.length) : true)
  .refine((indicator) => indicator.type === "multi" ? Boolean(indicator.options?.length) : true)
  .refine((indicator) => indicator.type === "bracket" ? Boolean(indicator.brackets?.length) : true);

export const scoringConfigSchema = z.object({
  id: z.string().min(1),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  official: z.boolean(),
  updatedAt: z.string().date(),
  source: z.object({ title: z.string().min(1), url: z.string().url().optional(), note: z.string().optional() }),
  scale: z.object({ min: z.number().finite(), max: z.number().finite() }).refine((scale) => scale.min < scale.max),
  threshold: z.object({
    value: z.number().finite(),
    comparator: z.enum(["lte", "lt"]),
    nearMarginPct: z.number().min(0).max(1),
  }),
  regional: z.object({
    key: z.enum(["division", "district"]),
    adjustments: z.record(z.string(), z.number()),
  }).optional(),
  categories: z.array(z.object({ id: z.string().min(1), labelKey: z.string().min(1) })).min(1),
  indicators: z.array(indicatorSchema).min(1),
  exclusions: z.array(z.object({
    id: z.string().min(1),
    labelKey: z.string().min(1),
    check: z.union([
      z.object({ field: z.string().min(1), equals: z.unknown() }),
      z.object({ expr: z.string().min(1) }),
    ]),
  })).default([]),
}).superRefine((config, ctx) => {
  const categoryIds = new Set(config.categories.map((category) => category.id));
  for (const indicator of config.indicators) {
    if (!categoryIds.has(indicator.categoryId)) {
      ctx.addIssue({ code: "custom", message: `Unknown categoryId: ${indicator.categoryId}`, path: ["indicators"] });
    }
  }
});

export type ScoringConfig = z.infer<typeof scoringConfigSchema>;
