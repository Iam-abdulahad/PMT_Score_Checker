export type PmtInput = {
  hh_size: number;
  hh_children: number;
  head_age_band: "<18" | "18-40" | "41-60" | "60+";
  head_edu: "none" | "class_1_5" | "class_6_12" | "above_12";
  spouse_edu: "none" | "class_1_5" | "class_6_12" | "above_12" | "no_spouse";
  labour_type: "agri_labour" | "non_agri_labour" | "none";
  land_owned: "none" | "lt_0_5_acre" | "0_5_to_1" | "gt_1";
  remittance_2y: boolean;
  wall_material: "mud" | "tin_bamboo_wood_mixed" | "brick_cement" | "other";
  floor_material: "mud" | "brick_cement" | "other";
  roof_material: "tin_wood" | "concrete" | "straw_leaf" | "other";
  rooms_count: number;
  separate_dining: boolean;
  separate_kitchen: boolean;
  water_source: "tubewell" | "tap" | "other";
  toilet_type: "pit_hole" | "sanitary" | "open" | "other";
  assets: string[];
  location_type: "union_village" | "upazila_town" | "city_corporation" | "other";
  cooking_fuel: "straw_leaf_husk" | "wood" | "lpg" | "electric" | "other";
  lpg_kg_month: number;
  electricity_source: "national_grid" | "solar" | "none";
  tenure_type: "owned" | "khas_govt_land" | "free_rent" | "rented";
  ethnic_minority: boolean;
  diesel_kg_month: number;
  members?: Array<{
    age: number;
    sex: "male" | "female" | "third_gender";
    education: string;
    occupation: string;
    annual_income_bdt: number;
    govt_employee: boolean;
    disability: boolean;
    student: boolean;
  }>;
};

export type ScoreStatus = "within" | "near" | "above";

export type ScoreResult = {
  total: number;
  threshold: number;
  status: ScoreStatus;
  byCategory: Array<{ id: string; points: number; max: number }>;
  lines: Array<{ indicatorId: string; optionId?: string; points: number }>;
  exclusions: Array<{ id: string; triggered: boolean }>;
  config: { id: string; version: string; official: boolean; updatedAt: string };
};
