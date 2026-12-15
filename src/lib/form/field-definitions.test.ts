import { describe, expect, it } from "vitest";
import { fieldDefinitions, getFieldsForStep, wizardSteps, wizardAnswerSchema } from "./field-definitions";

describe("wizard field registry", () => {
  it("contains the 24 stable household fields", () => {
    expect(fieldDefinitions).toHaveLength(24);
    expect(new Set(fieldDefinitions.map((field) => field.id)).size).toBe(24);
  });

  it("covers six steps and cross-validates household children", () => {
    expect(wizardSteps).toHaveLength(6);
    expect(getFieldsForStep(0).length).toBeGreaterThan(0);

    const result = wizardAnswerSchema.safeParse({
      hh_size: 2,
      hh_children: 3,
      head_age_band: "18-40",
      head_edu: "none",
      spouse_edu: "no_spouse",
      wall_material: "mud",
      floor_material: "mud",
      roof_material: "tin_wood",
      rooms_count: 1,
      separate_dining: false,
      separate_kitchen: false,
      water_source: "tubewell",
      toilet_type: "pit_hole",
      location_type: "union_village",
      cooking_fuel: "wood",
      lpg_kg_month: 0,
      electricity_source: "national_grid",
      tenure_type: "owned",
      ethnic_minority: false,
      assets: [],
      diesel_kg_month: 0,
      labour_type: "none",
      land_owned: "none",
      remittance_2y: false,
    });

    expect(result.success).toBe(false);
  });
});
