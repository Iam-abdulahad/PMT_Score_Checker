import { fieldDefinitions } from "@/lib/form/field-definitions";
import { mapImportedValue, normalizeBangla } from "./dictionary";
import type { ImportResult, ImportedField } from "./types";

function levenshtein(a: string, b: string): number {
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    for (let j = 0; j <= b.length; j += 1) previous[j] = current[j];
  }
  return previous[b.length];
}

export function detectCorruption(text: string): boolean {
  if (!text.trim()) return true;
  const conjunctMarkers = (text.match(/[ব্যদষড়ঢ়ঞ]/g) ?? []).length;
  const replacementMarks = (text.match(/[�□]/g) ?? []).length;
  const words = text.match(/[\u0980-\u09FF]+/g) ?? [];
  return replacementMarks > 0 || (words.length > 20 && conjunctMarkers / words.length < 0.02);
}

const banglaLabels: Record<string, string> = {
  hh_size: "পরিবারের সদস্য সংখ্যা", hh_children: "শিশু সংখ্যা", head_age_band: "পারিবারিক প্রধানের বয়স",
  head_edu: "প্রধানের শিক্ষা", spouse_edu: "স্বামীস্ত্রীর শিক্ষা", wall_material: "দেয়ালের উপাদান",
  floor_material: "মেঝের উপাদান", roof_material: "ছাদের উপাদান", rooms_count: "ঘরের সংখ্যা",
  separate_dining: "আলাদা ডাইনিংরুম", separate_kitchen: "আলাদা রান্নাঘর", water_source: "পানির উৎস",
  toilet_type: "টয়লেট", assets: "সম্পদ", location_type: "অবস্থান", cooking_fuel: "রান্নার জ্বালানি",
  lpg_kg_month: "এলপিজি", electricity_source: "বিদ্যুৎ", tenure_type: "মালিকানা",
  ethnic_minority: "সংখ্যালঘু", diesel_kg_month: "ডিজেল", labour_type: "শ্রম", land_owned: "জমি",
  remittance_2y: "বিদেশ থেকে টাকা",
};

export function parseAnchoredText(text: string): ImportResult {
  const normalizedText = normalizeBangla(text);
  if (!normalizedText || !/[\u0980-\u09FF]/.test(normalizedText)) {
    return { fields: [], lowConfidence: true, blank: true };
  }

  const lines = normalizedText.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const fields: ImportedField[] = [];

  for (const field of fieldDefinitions) {
    const label = normalizeBangla(banglaLabels[field.id] ?? "");
    let bestDistance = Number.POSITIVE_INFINITY;
    let bestLineIndex = -1;

    for (let index = 0; index < lines.length; index += 1) {
      const candidate = normalizeBangla(lines[index]);
      const distance = levenshtein(label, candidate.slice(0, Math.max(label.length + 4, 8)));
      if (distance < bestDistance) {
        bestDistance = distance;
        bestLineIndex = index;
      }
    }

    if (bestLineIndex < 0 || bestDistance > 8) continue;

    const anchorLine = lines[bestLineIndex];
    const colonParts = anchorLine.split(/[:=]/);
    const rawValue = colonParts.length > 1 ? colonParts.slice(1).join(":") : lines[bestLineIndex + 1] ?? "";
    const mapped = mapImportedValue(rawValue);

    fields.push({
      fieldId: field.id,
      value: mapped.value,
      confidence: mapped.confidence,
      confirmed: false,
    });
  }

  return {
    fields,
    lowConfidence: fields.some((field) => field.confidence !== "high"),
    blank: fields.length === 0,
  };
}
