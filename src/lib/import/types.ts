export type ImportConfidence = "high" | "medium" | "low";

export type ImportedField = {
  fieldId: string;
  value: unknown;
  confidence: ImportConfidence;
  confirmed: boolean;
};

export type ImportResult = {
  fields: ImportedField[];
  lowConfidence: boolean;
  blank: boolean;
};
