"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ImageDown, Pencil, RotateCcw } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useWizardStore } from "@/lib/form/wizard-store";
import { fieldDefinitions } from "@/lib/form/field-definitions";
import { score } from "@/lib/scoring/engine";
import demoConfig from "@/lib/scoring/configs/demo-uncalibrated.json";
import type { ScoreResult } from "@/lib/scoring/types";
import { exportResultPdf, exportResultPng } from "@/lib/export/export-result";
import { ScoreDisplay } from "@/components/ui/score-display";
import { BreakdownList } from "@/components/ui/breakdown-list";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Callout } from "@/components/ui/callout";

const completeDefaults = {
  hh_size: 1,
  hh_children: 0,
  head_age_band: "18-40",
  head_edu: "none",
  spouse_edu: "no_spouse",
  labour_type: "none",
  land_owned: "none",
  remittance_2y: false,
  wall_material: "mud",
  floor_material: "mud",
  roof_material: "tin_wood",
  rooms_count: 1,
  separate_dining: false,
  separate_kitchen: false,
  water_source: "tubewell",
  toilet_type: "pit_hole",
  assets: [],
  location_type: "union_village",
  cooking_fuel: "wood",
  lpg_kg_month: 0,
  electricity_source: "national_grid",
  tenure_type: "owned",
  ethnic_minority: false,
  diesel_kg_month: 0,
};

export function Result({ locale }: { locale: "bn" | "en" }) {
  const t = useTranslations();
  const router = useRouter();
  const { answers, setAnswer, reset, setStep } = useWizardStore();
  const [whatIfField, setWhatIfField] = useState("wall_material");
  const [whatIfValue, setWhatIfValue] = useState("brick_cement");
  const [whatIfDelta, setWhatIfDelta] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);

  const input = useMemo(() => ({ ...completeDefaults, ...answers }), [answers]);

  let result: ScoreResult | null = null;
  let invalid = false;
  try {
    result = score(input, demoConfig);
  } catch {
    invalid = true;
  }

  if (invalid || !result) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Callout tone="warn" title={t("result.maintenanceTitle")}>{t("result.maintenanceText")}</Callout>
        <button type="button" className="mt-6 h-12 rounded-input border border-line bg-surface px-6 text-ink-900" onClick={() => { setStep(0); router.push("/check", { locale }); }}>{t("result.edit")}</button>
      </main>
    );
  }

  const safeResult = result;
  const statusLabel = t(`result.status.${safeResult.status}`);
  const max = demoConfig.scale.max;
  const selectedField = fieldDefinitions.find((field) => field.id === whatIfField);

  function applyWhatIf() {
    if (!selectedField) return;
    const nextValue = selectedField.kind === "number"
      ? Number(whatIfValue)
      : selectedField.kind === "boolean"
        ? whatIfValue === "true"
        : whatIfValue;

    setAnswer(whatIfField as keyof typeof answers, nextValue);
    const changedInput = { ...input, [whatIfField]: nextValue };
    try {
      const changedResult = score(changedInput, demoConfig);
      setWhatIfDelta(changedResult.total - safeResult.total);
    } catch {
      setWhatIfDelta(null);
    }
  }

  async function exportImage(format: "png" | "pdf") {
    const element = document.querySelector<HTMLElement>("#result-export-card");
    if (!element) return;

    setExporting(true);
    try {
      const common = {
        element,
        title: t("common.brand"),
        disclaimer: t("common.disclaimer"),
        calibrationText: t("result.calibrationText"),
        filename: "pmt-score-indicative",
      };
      if (format === "png") await exportResultPng(common);
      else await exportResultPdf(common);
    } finally {
      setExporting(false);
    }
  }

  function startOver() {
    reset();
    router.push("/check", { locale });
  }

  const categoryLabels: Record<string, string> = {
    household: t("result.categories.household"),
    housing: t("result.categories.housing"),
    assets: t("result.categories.assets"),
    livelihood: t("result.categories.livelihood"),
  };

  const breakdown = safeResult.byCategory.map((item) => ({ label: categoryLabels[item.id] ?? item.id, points: item.points, max: item.max }));

  return (
    <main className="min-h-dvh overflow-x-hidden bg-paper px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div id="result-export-card">
        <Callout tone="warn" title={t("result.calibrationTitle")}>{t("result.calibrationText")}</Callout>

        <div className="mt-6">
          <ScoreDisplay score={safeResult.total} threshold={safeResult.threshold} max={max} status={safeResult.status} locale={locale} statusLabel={statusLabel} />
        </div>

        <section className="mt-6 rounded-card border border-line bg-surface p-6 shadow-2">
          <h2 className="text-h2 font-semibold text-ink-950">{t("result.breakdown")}</h2>
          <div className="mt-4"><BreakdownList items={breakdown} /></div>
        </section>

        <section className="mt-6 rounded-card border border-line bg-surface p-6">
          <h2 className="text-h3 font-semibold text-ink-950">{t("result.whatAffects")}</h2>
          <p className="mt-2 text-small text-ink-700">{t("result.whatIfNote")}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_48px]">
            <label className="grid min-w-0 gap-2 text-small text-ink-700">{t("result.answer")}
              <select className="h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-ink-900" value={whatIfField} onChange={(event) => {
                const field = fieldDefinitions.find((candidate) => candidate.id === event.target.value);
                setWhatIfField(event.target.value);
                setWhatIfValue(field?.kind === "boolean" ? "false" : field?.options?.[0]?.value ?? "1");
              }}>
                {fieldDefinitions.map((field) => <option key={field.id} value={field.id}>{t(field.labelKey)}</option>)}
              </select>
            </label>

            <label className="grid min-w-0 gap-2 text-small text-ink-700">{t("result.newValue")}
              {selectedField?.kind === "number" ? (
                <input className="h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-ink-900" type="number" min={selectedField.min} max={selectedField.max} value={whatIfValue} onChange={(event) => setWhatIfValue(event.target.value)} />
              ) : selectedField?.kind === "boolean" ? (
                <select className="h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-ink-900" value={whatIfValue} onChange={(event) => setWhatIfValue(event.target.value)}><option value="true">{t("wizard.options.yes")}</option><option value="false">{t("wizard.options.no")}</option></select>
              ) : (
                <select className="h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-ink-900" value={whatIfValue} onChange={(event) => setWhatIfValue(event.target.value)}>{(selectedField?.options ?? []).map((option) => <option key={option.value} value={option.value}>{t(option.labelKey)}</option>)}</select>
              )}
            </label>

            <button type="button" className="h-12 self-end rounded-input bg-emerald-600 px-4 text-on-primary" onClick={applyWhatIf} aria-label={t("result.apply")}>→</button>
          </div>
          {whatIfDelta !== null ? <p className="mt-4 inline-flex min-h-12 items-center rounded-pill bg-surface-2 px-4 text-small tabular-nums text-ink-900" aria-live="polite">{whatIfDelta >= 0 ? "+" : ""}{whatIfDelta}</p> : null}
        </section>

        {safeResult.exclusions.some((item) => item.triggered) ? (
          <div className="mt-6"><Callout tone="risk" title={t("result.exclusionTitle")}>{t("result.exclusionText")}</Callout></div>
        ) : null}

        <section className="mt-6 rounded-card border border-line bg-surface p-6">
          <p className="text-small text-ink-700">{t("result.configVersion", { version: safeResult.config.version, date: safeResult.config.updatedAt })}</p>
          <div className="mt-4"><Disclaimer /></div>
        </section>
        </div>

        <nav className="mt-6 grid gap-3 sm:grid-cols-4" aria-label={t("result.actions")}>
          <button type="button" className="inline-flex h-12 items-center justify-center gap-2 rounded-input border border-line bg-surface px-4 text-ink-900" onClick={() => { setStep(5); router.push("/check", { locale }); }}><Pencil size={20} />{t("result.edit")}</button>
          <button type="button" className="inline-flex h-12 items-center justify-center gap-2 rounded-input border border-line bg-surface px-4 text-ink-900 disabled:opacity-50" disabled={exporting} onClick={() => exportImage("png")}><ImageDown size={20} />{t("result.exportPng")}</button>
          <button type="button" className="h-12 rounded-input border border-line bg-surface px-4 text-ink-900 disabled:opacity-50" disabled={exporting} onClick={() => exportImage("pdf")}>{t("result.exportPdf")}</button>
          <button type="button" className="inline-flex h-12 items-center justify-center gap-2 rounded-input border border-line bg-surface px-4 text-ink-900" onClick={startOver}><RotateCcw size={20} />{t("result.startOver")}</button>
        </nav>
      </div>
    </main>
  );
}
