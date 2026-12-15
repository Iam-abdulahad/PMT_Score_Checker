import type { ImportConfidence } from "./types";

const normalizeMap: Record<string, string> = {
  "হ্যাঁ": "true",
  "না": "false",
  "কাদা": "mud",
  "ইট": "brick_cement",
  "সিমেন্ট": "brick_cement",
  "টিন": "tin_wood",
  "কংক্রিট": "concrete",
  "নলকূপ": "tubewell",
  "ট্যাপ": "tap",
  "স্যানিটারি": "sanitary",
  "খোলা": "open",
  "ইউনিয়ন": "union_village",
  "গ্রাম": "union_village",
  "উপজেলা": "upazila_town",
  "সিটি": "city_corporation",
  "নিজের": "owned",
  "খাস": "khas_govt_land",
  "ভাড়া": "rented",
  "কোন জমি নেই": "none",
  "কৃষি শ্রমিক": "agri_labour",
  "অকৃষি শ্রমিক": "non_agri_labour",
};

export function normalizeBangla(raw: string): string {
  return raw
    .normalize("NFKC")
    .replace(/[\u200d\u200c]/g, "")
    .replace(/[\s]+/g, " ")
    .replace(/[,.!?]/g, "")
    .trim();
}

export function mapImportedValue(raw: string): { value: unknown; confidence: ImportConfidence } {
  const normalized = normalizeBangla(raw);
  if (normalizeMap[normalized]) return { value: normalizeMap[normalized], confidence: "high" };

  if (/^-?\d+(\.\d+)?$/.test(normalized)) {
    return { value: Number(normalized), confidence: "high" };
  }

  for (const [label, value] of Object.entries(normalizeMap)) {
    if (normalized.includes(label) || label.includes(normalized)) {
      return { value, confidence: "medium" };
    }
  }

  return { value: normalized, confidence: normalized ? "low" : "low" };
}
