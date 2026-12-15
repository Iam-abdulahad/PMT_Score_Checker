const allowedFieldIds = new Set([
  "hh_size", "hh_children", "head_age_band", "head_edu", "spouse_edu",
  "labour_type", "land_owned", "remittance_2y", "wall_material", "floor_material",
  "roof_material", "rooms_count", "separate_dining", "separate_kitchen", "water_source",
  "toilet_type", "assets", "location_type", "cooking_fuel", "lpg_kg_month",
  "electricity_source", "tenure_type", "ethnic_minority", "diesel_kg_month",
]);

export function stripIdentifiers<T extends { fieldId: string; value: unknown }>(fields: T[]): T[] {
  return fields.filter((field) => allowedFieldIds.has(field.fieldId));
}
