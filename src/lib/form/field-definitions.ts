import { z } from "zod";

export type FieldKind = "number" | "radio" | "checkbox" | "boolean";

export type FieldDefinition = {
  id: string;
  step: number;
  kind: FieldKind;
  labelKey: string;
  min?: number;
  max?: number;
  options?: Array<{ value: string; labelKey: string }>;
};

export const wizardSteps = [
  { id: "household", labelKey: "wizard.steps.household" },
  { id: "housing", labelKey: "wizard.steps.housing" },
  { id: "assets", labelKey: "wizard.steps.assets" },
  { id: "livelihood", labelKey: "wizard.steps.livelihood" },
  { id: "members", labelKey: "wizard.steps.members" },
  { id: "review", labelKey: "wizard.steps.review" },
] as const;

export const fieldDefinitions: FieldDefinition[] = [
  { id: "hh_size", step: 0, kind: "number", labelKey: "wizard.fields.hhSize", min: 1, max: 20 },
  { id: "hh_children", step: 0, kind: "number", labelKey: "wizard.fields.hhChildren", min: 0, max: 20 },
  { id: "head_age_band", step: 0, kind: "radio", labelKey: "wizard.fields.headAgeBand", options: [{ value: "<18", labelKey: "wizard.options.lt18" }, { value: "18-40", labelKey: "wizard.options.age18to40" }, { value: "41-60", labelKey: "wizard.options.age41to60" }, { value: "60+", labelKey: "wizard.options.age60plus" }] },
  { id: "head_edu", step: 0, kind: "radio", labelKey: "wizard.fields.headEdu", options: [{ value: "none", labelKey: "wizard.options.eduNone" }, { value: "class_1_5", labelKey: "wizard.options.edu1to5" }, { value: "class_6_12", labelKey: "wizard.options.edu6to12" }, { value: "above_12", labelKey: "wizard.options.eduAbove12" }] },
  { id: "spouse_edu", step: 0, kind: "radio", labelKey: "wizard.fields.spouseEdu", options: [{ value: "no_spouse", labelKey: "wizard.options.noSpouse" }, { value: "none", labelKey: "wizard.options.eduNone" }, { value: "class_1_5", labelKey: "wizard.options.edu1to5" }, { value: "class_6_12", labelKey: "wizard.options.edu6to12" }, { value: "above_12", labelKey: "wizard.options.eduAbove12" }] },

  { id: "wall_material", step: 1, kind: "radio", labelKey: "wizard.fields.wallMaterial", options: [{ value: "mud", labelKey: "wizard.options.wallMud" }, { value: "tin_bamboo_wood_mixed", labelKey: "wizard.options.wallMixed" }, { value: "brick_cement", labelKey: "wizard.options.wallBrick" }, { value: "other", labelKey: "wizard.options.other" }] },
  { id: "floor_material", step: 1, kind: "radio", labelKey: "wizard.fields.floorMaterial", options: [{ value: "mud", labelKey: "wizard.options.floorMud" }, { value: "brick_cement", labelKey: "wizard.options.floorBrick" }, { value: "other", labelKey: "wizard.options.other" }] },
  { id: "roof_material", step: 1, kind: "radio", labelKey: "wizard.fields.roofMaterial", options: [{ value: "tin_wood", labelKey: "wizard.options.roofTin" }, { value: "concrete", labelKey: "wizard.options.roofConcrete" }, { value: "straw_leaf", labelKey: "wizard.options.roofStraw" }, { value: "other", labelKey: "wizard.options.other" }] },
  { id: "rooms_count", step: 1, kind: "number", labelKey: "wizard.fields.roomsCount", min: 1, max: 10 },
  { id: "separate_dining", step: 1, kind: "boolean", labelKey: "wizard.fields.separateDining" },
  { id: "separate_kitchen", step: 1, kind: "boolean", labelKey: "wizard.fields.separateKitchen" },
  { id: "water_source", step: 1, kind: "radio", labelKey: "wizard.fields.waterSource", options: [{ value: "tubewell", labelKey: "wizard.options.waterTubewell" }, { value: "tap", labelKey: "wizard.options.waterTap" }, { value: "other", labelKey: "wizard.options.other" }] },
  { id: "toilet_type", step: 1, kind: "radio", labelKey: "wizard.fields.toiletType", options: [{ value: "pit_hole", labelKey: "wizard.options.toiletPit" }, { value: "sanitary", labelKey: "wizard.options.toiletSanitary" }, { value: "open", labelKey: "wizard.options.toiletOpen" }, { value: "other", labelKey: "wizard.options.other" }] },
  { id: "location_type", step: 1, kind: "radio", labelKey: "wizard.fields.location", options: [{ value: "union_village", labelKey: "wizard.options.locationUnion" }, { value: "upazila_town", labelKey: "wizard.options.locationUpazila" }, { value: "city_corporation", labelKey: "wizard.options.locationCity" }, { value: "other", labelKey: "wizard.options.other" }] },
  { id: "cooking_fuel", step: 1, kind: "radio", labelKey: "wizard.fields.cookingFuel", options: [{ value: "straw_leaf_husk", labelKey: "wizard.options.fuelStraw" }, { value: "wood", labelKey: "wizard.options.fuelWood" }, { value: "lpg", labelKey: "wizard.options.fuelLpg" }, { value: "electric", labelKey: "wizard.options.fuelElectric" }, { value: "other", labelKey: "wizard.options.other" }] },
  { id: "lpg_kg_month", step: 1, kind: "number", labelKey: "wizard.fields.lpg", min: 0, max: 50 },
  { id: "electricity_source", step: 1, kind: "radio", labelKey: "wizard.fields.electricity", options: [{ value: "national_grid", labelKey: "wizard.options.grid" }, { value: "solar", labelKey: "wizard.options.solar" }, { value: "none", labelKey: "wizard.options.none" }] },
  { id: "tenure_type", step: 1, kind: "radio", labelKey: "wizard.fields.tenure", options: [{ value: "owned", labelKey: "wizard.options.tenureOwned" }, { value: "khas_govt_land", labelKey: "wizard.options.tenureKhas" }, { value: "free_rent", labelKey: "wizard.options.tenureFree" }, { value: "rented", labelKey: "wizard.options.tenureRented" }] },
  { id: "ethnic_minority", step: 1, kind: "boolean", labelKey: "wizard.fields.ethnicMinority" },

  { id: "assets", step: 2, kind: "checkbox", labelKey: "wizard.fields.assets", options: [{ value: "bed", labelKey: "wizard.options.assetBed" }, { value: "electric_fan", labelKey: "wizard.options.assetFan" }, { value: "mobile_phone", labelKey: "wizard.options.assetMobile" }, { value: "almirah_wardrobe_showcase_dressing_table", labelKey: "wizard.options.assetAlmirah" }, { value: "tv", labelKey: "wizard.options.assetTv" }, { value: "fridge", labelKey: "wizard.options.assetFridge" }, { value: "motorcycle", labelKey: "wizard.options.assetMotorcycle" }] },
  { id: "diesel_kg_month", step: 2, kind: "number", labelKey: "wizard.fields.diesel", min: 0, max: 200 },

  { id: "labour_type", step: 3, kind: "radio", labelKey: "wizard.fields.labourType", options: [{ value: "agri_labour", labelKey: "wizard.options.labourAgri" }, { value: "non_agri_labour", labelKey: "wizard.options.labourNonAgri" }, { value: "none", labelKey: "wizard.options.none" }] },
  { id: "land_owned", step: 3, kind: "radio", labelKey: "wizard.fields.landOwned", options: [{ value: "none", labelKey: "wizard.options.landNone" }, { value: "lt_0_5_acre", labelKey: "wizard.options.landLt05" }, { value: "0_5_to_1", labelKey: "wizard.options.land05to1" }, { value: "gt_1", labelKey: "wizard.options.landGt1" }] },
  { id: "remittance_2y", step: 3, kind: "boolean", labelKey: "wizard.fields.remittance" },
];

export const getFieldsForStep = (step: number) => fieldDefinitions.filter((field) => field.step === step);

export const wizardAnswerSchema = z.object({
  hh_size: z.number().int().min(1).max(20),
  hh_children: z.number().int().min(0).max(20),
  head_age_band: z.string().min(1),
  head_edu: z.string().min(1),
  spouse_edu: z.string().min(1),
  wall_material: z.string().min(1),
  floor_material: z.string().min(1),
  roof_material: z.string().min(1),
  rooms_count: z.number().int().min(1).max(10),
  separate_dining: z.boolean(),
  separate_kitchen: z.boolean(),
  water_source: z.string().min(1),
  toilet_type: z.string().min(1),
  location_type: z.string().min(1),
  cooking_fuel: z.string().min(1),
  lpg_kg_month: z.number().int().min(0).max(50),
  electricity_source: z.string().min(1),
  tenure_type: z.string().min(1),
  ethnic_minority: z.boolean(),
  assets: z.array(z.string()),
  diesel_kg_month: z.number().int().min(0).max(200),
  labour_type: z.string().min(1),
  land_owned: z.string().min(1),
  remittance_2y: z.boolean(),
}).refine((value) => value.hh_children <= value.hh_size, { path: ["hh_children"] });

export type WizardAnswers = z.infer<typeof wizardAnswerSchema>;
