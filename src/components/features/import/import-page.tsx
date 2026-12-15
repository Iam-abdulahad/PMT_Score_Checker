"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useWizardStore } from "@/lib/form/wizard-store";
import { fieldDefinitions } from "@/lib/form/field-definitions";
import { parseApplicationPdf } from "@/lib/import/parser";
import type { ImportedField } from "@/lib/import/types";
import { Dropzone } from "@/components/ui/dropzone";
import { Callout } from "@/components/ui/callout";

export function ImportPage({ locale }: { locale: "bn" | "en" }) {
  const t = useTranslations();
  const router = useRouter();
  const { setAnswer, setStep } = useWizardStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<ImportedField[]>([]);

  async function onFiles(files: File[]) {
    setError(null);
    setFields([]);

    if (!files.length) return;
    const file = files[0];

    setBusy(true);
    try {
      const result = await parseApplicationPdf(file);
      if (result.blank) {
        setError(t("import.errors.blank"));
      } else {
        setFields(result.fields);
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "unknown";
      if (message === "unsupported-file") setError(t("import.errors.unsupported"));
      else if (message === "unsupported-page-count") setError(t("import.errors.pageCount"));
      else if (message === "ocr-canvas-unavailable") setError(t("import.errors.ocr"));
      else setError(t("import.errors.parse"));
    } finally {
      setBusy(false);
    }
  }

  function updateField(index: number, patch: Partial<ImportedField>) {
    setFields((current) => current.map((field, fieldIndex) => fieldIndex === index ? { ...field, ...patch } : field));
  }

  function confirmImport() {
    if (!fields.length || fields.some((field) => !field.confirmed)) return;

    for (const field of fields) {
      setAnswer(field.fieldId as never, field.value);
    }
    setStep(5);
    router.push("/check", { locale });
  }

  const allConfirmed = fields.length > 0 && fields.every((field) => field.confirmed);

  return (
    <main className="min-h-dvh bg-paper px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-h1 font-semibold text-ink-950">{t("import.title")}</h1>
        <p className="mt-4 text-body text-ink-700">{t("import.privacy")}</p>

        {fields.length === 0 ? (
          <div className="mt-6">
            <Dropzone accept="application/pdf" onFiles={onFiles} busy={busy} />
            {busy ? <p className="mt-4 text-small text-ink-700" aria-live="polite">{t("import.progress")}</p> : null}
            {error ? <div className="mt-4"><Callout tone="warn" title={t("import.errorTitle")}>{error}</Callout></div> : null}
          </div>
        ) : (
          <section className="mt-6" aria-labelledby="review-heading">
            <Callout tone="info" title={t("import.reviewTitle")}>{t("import.reviewText")}</Callout>
            <h2 id="review-heading" className="mt-6 text-h2 font-semibold text-ink-950">{t("import.reviewHeading")}</h2>

            <div className="mt-4 divide-y divide-line rounded-card border border-line bg-surface px-4">
              {fields.map((field, index) => {
                const definition = fieldDefinitions.find((candidate) => candidate.id === field.fieldId);
                const label = definition ? t(definition.labelKey) : field.fieldId;
                const confidenceClass = field.confidence === "high" ? "bg-ok-bg text-ok" : field.confidence === "medium" ? "bg-warn-bg text-warn" : "bg-risk-bg text-risk";

                return (
                  <div key={field.fieldId} className="grid gap-3 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
                    <label className="grid min-w-0 gap-2 text-small text-ink-700">{label}
                      {typeof field.value === "number" ? (
                        <input className="h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-ink-900" type="number" value={field.value} onChange={(event) => updateField(index, { value: Number(event.target.value) })} />
                      ) : typeof field.value === "boolean" ? (
                        <select className="h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-ink-900" value={String(field.value)} onChange={(event) => updateField(index, { value: event.target.value === "true" })}><option value="true">{t("wizard.options.yes")}</option><option value="false">{t("wizard.options.no")}</option></select>
                      ) : (
                        <input className="h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-ink-900" value={typeof field.value === "string" ? field.value : ""} onChange={(event) => updateField(index, { value: event.target.value })} />
                      )}
                    </label>

                    <span className={`inline-flex h-12 items-center justify-center rounded-pill px-4 text-small ${confidenceClass}`}>{t(`import.confidence.${field.confidence}`)}</span>

                    <label className="flex min-h-12 items-center gap-3 text-small text-ink-900">
                      <input type="checkbox" checked={field.confirmed} onChange={(event) => updateField(index, { confirmed: event.target.checked })} />
                      {t("import.confirmField")}
                    </label>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button type="button" className="h-12 rounded-input border border-line bg-surface px-6 text-ink-900" onClick={() => setFields([])}>{t("import.chooseAnother")}</button>
              <button type="button" className="h-12 rounded-input bg-emerald-600 px-6 text-on-primary disabled:opacity-50" disabled={!allConfirmed} onClick={confirmImport}>{t("import.confirmAll")}</button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
