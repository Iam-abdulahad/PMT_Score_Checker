"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useWizardStore } from "@/lib/form/wizard-store";
import { fieldDefinitions, getFieldsForStep, wizardSteps, type FieldDefinition } from "@/lib/form/field-definitions";
import { Field } from "@/components/ui/field";
import { RadioCardGroup } from "@/components/ui/radio-card-group";
import { CheckboxCardGroup } from "@/components/ui/checkbox-card-group";
import { NumberStepper } from "@/components/ui/number-stepper";
import { StepProgress } from "@/components/ui/step-progress";

function answeredCount(answers: Record<string, unknown>) {
  return fieldDefinitions.filter((field) => {
    const value = answers[field.id];
    if (field.kind === "checkbox") return Array.isArray(value);
    if (field.kind === "boolean") return typeof value === "boolean";
    if (field.kind === "number") return typeof value === "number";
    return typeof value === "string" && value.length > 0;
  }).length;
}

export function Wizard({ locale }: { locale: "bn" | "en" }) {
  const t = useTranslations();
  const router = useRouter();
  const { currentStep, answers, setAnswer, setStep, reset } = useWizardStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const stepFields = useMemo(() => getFieldsForStep(currentStep), [currentStep]);
  const completed = answeredCount(answers as Record<string, unknown>);
  const members = (answers.members ?? []) as Array<Record<string, unknown>>;

  function validateStep(step: number) {
    const nextErrors: Record<string, string> = {};

    if (step < 4) {
      for (const field of getFieldsForStep(step)) {
        const value = answers[field.id as keyof typeof answers];
        if (field.kind === "checkbox") continue;
        if (field.kind === "boolean") continue;
        if (value === undefined || value === null || value === "") {
          nextErrors[field.id] = t("wizard.validation.required");
        }
      }
    }

    if (typeof answers.hh_size === "number" && typeof answers.hh_children === "number" && answers.hh_children > answers.hh_size) {
      nextErrors.hh_children = t("wizard.validation.childrenLimit");
    }

    if (step === 4 && members.length > 0) {
      for (const member of members) {
        if (typeof member.age !== "number" || typeof member.sex !== "string") {
          nextErrors.members = t("wizard.validation.memberRequired");
          break;
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function next() {
    if (!validateStep(currentStep)) return;
    if (currentStep < wizardSteps.length - 1) setStep(currentStep + 1);
    else router.push("/result", { locale });
  }

  function back() {
    setErrors({});
    if (currentStep > 0) setStep(currentStep - 1);
  }

  function updateMembers(nextMembers: Array<Record<string, unknown>>) {
    setAnswer("members", nextMembers);
  }

  function renderField(field: FieldDefinition) {
    const value = answers[field.id as keyof typeof answers];
    const error = errors[field.id];

    if (field.kind === "number") {
      const numericValue = typeof value === "number" ? value : field.min ?? 0;
      return (
        <Field key={field.id} label={t(field.labelKey)} error={error} required>
          <NumberStepper min={field.min ?? 0} max={field.max ?? 100} step={1} value={numericValue} onChange={(nextValue) => setAnswer(field.id as keyof typeof answers, nextValue)} />
        </Field>
      );
    }

    if (field.kind === "checkbox") {
      const selected = Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
      return (
        <Field key={field.id} label={t(field.labelKey)} hint={t("wizard.assetHint")} error={error}>
          <CheckboxCardGroup name={field.id} columns="2" value={selected} onChange={(nextValue) => setAnswer(field.id as keyof typeof answers, nextValue)} options={(field.options ?? []).map((option) => ({ value: option.value, label: t(option.labelKey) }))} />
        </Field>
      );
    }

    if (field.kind === "boolean") {
      const selected = typeof value === "boolean" ? String(value) : "false";
      return (
        <Field key={field.id} label={t(field.labelKey)} error={error}>
          <RadioCardGroup name={field.id} columns="2" value={selected} onChange={(nextValue) => setAnswer(field.id as keyof typeof answers, nextValue === "true")} options={[{ value: "true", label: t("wizard.options.yes") }, { value: "false", label: t("wizard.options.no") }]} />
        </Field>
      );
    }

    return (
      <Field key={field.id} label={t(field.labelKey)} error={error} required>
        <RadioCardGroup name={field.id} columns="2" value={typeof value === "string" ? value : undefined} onChange={(nextValue) => setAnswer(field.id as keyof typeof answers, nextValue)} options={(field.options ?? []).map((option) => ({ value: option.value, label: t(option.labelKey) }))} />
      </Field>
    );
  }

  return (
    <div className="min-h-dvh bg-paper pb-24 lg:pb-8">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink-950">{t("common.brand")}</span>
            <button type="button" onClick={() => { reset(); setErrors({}); }} className="min-h-12 rounded-input px-4 text-small text-ink-700 underline">{t("wizard.startOver")}</button>
          </div>
          <div className="mt-4"><StepProgress steps={wizardSteps.map((step) => ({ id: step.id, label: t(step.labelKey) }))} current={currentStep} /></div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[640px_320px] lg:justify-center">
          <section>
            <h1 className="text-h1 font-semibold text-ink-950">{t(wizardSteps[currentStep].labelKey)}</h1>

            {currentStep === 4 ? (
              <div className="mt-6 space-y-4">
                <Field label={t("wizard.members.title")} hint={t("wizard.members.hint")}>
                  <button type="button" className="min-h-12 rounded-input bg-emerald-600 px-6 font-medium text-on-primary" onClick={() => updateMembers([...members, { age: 18, sex: "", education: "", occupation: "", annual_income_bdt: 0, govt_employee: false, disability: false, student: false }])}>{t("wizard.members.add")}</button>
                </Field>
                {errors.members ? <p className="text-small text-risk" role="alert">{errors.members}</p> : null}
                {members.map((member, index) => (
                  <Field key={index} label={`${t("wizard.members.member")} ${index + 1}`}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="grid gap-2 text-small text-ink-700">{t("wizard.members.age")}<input className="h-12 rounded-input border border-line bg-surface px-4 text-ink-900" type="number" min={0} max={120} value={typeof member.age === "number" ? member.age : 18} onChange={(event) => updateMembers(members.map((item, itemIndex) => itemIndex === index ? { ...item, age: Number(event.target.value) } : item))} /></label>
                      <label className="grid gap-2 text-small text-ink-700">{t("wizard.members.sex")}<select className="h-12 rounded-input border border-line bg-surface px-4 text-ink-900" value={typeof member.sex === "string" ? member.sex : ""} onChange={(event) => updateMembers(members.map((item, itemIndex) => itemIndex === index ? { ...item, sex: event.target.value } : item))}><option value="">{t("wizard.options.select")}</option><option value="male">{t("wizard.options.male")}</option><option value="female">{t("wizard.options.female")}</option><option value="third_gender">{t("wizard.options.thirdGender")}</option></select></label>
                      <label className="grid gap-2 text-small text-ink-700">{t("wizard.members.education")}<input className="h-12 rounded-input border border-line bg-surface px-4 text-ink-900" value={typeof member.education === "string" ? member.education : ""} onChange={(event) => updateMembers(members.map((item, itemIndex) => itemIndex === index ? { ...item, education: event.target.value } : item))} /></label>
                      <label className="grid gap-2 text-small text-ink-700">{t("wizard.members.occupation")}<input className="h-12 rounded-input border border-line bg-surface px-4 text-ink-900" value={typeof member.occupation === "string" ? member.occupation : ""} onChange={(event) => updateMembers(members.map((item, itemIndex) => itemIndex === index ? { ...item, occupation: event.target.value } : item))} /></label>
                    </div>
                    <button type="button" className="mt-4 min-h-12 rounded-input border border-line px-4 text-risk" onClick={() => updateMembers(members.filter((_, itemIndex) => itemIndex !== index))}>{t("wizard.members.remove")}</button>
                  </Field>
                ))}
              </div>
            ) : currentStep === 5 ? (
              <div className="mt-6 space-y-4">
                {wizardSteps.slice(0, 5).map((step, index) => {
                  const fields = getFieldsForStep(index);
                  return (
                    <section key={step.id} className="rounded-card border border-line bg-surface p-6">
                      <h2 className="text-h3 font-semibold text-ink-950">{t(step.labelKey)}</h2>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {fields.map((field) => <p key={field.id} className="text-small text-ink-700"><span className="font-medium text-ink-900">{t(field.labelKey)}:</span> {String(answers[field.id as keyof typeof answers] ?? t("wizard.notSet"))}</p>)}
                      </div>
                      {index === 4 ? <p className="mt-4 text-small text-ink-700">{t("wizard.members.count")}: {members.length}</p> : null}
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 space-y-4">{stepFields.map(renderField)}</div>
            )}
          </section>

          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-card border border-line bg-surface p-6 shadow-2">
              <h2 className="text-h3 font-semibold text-ink-950">{t("wizard.summary.title")}</h2>
              <p className="mt-3 text-body text-ink-700">{completed} / {fieldDefinitions.length} {t("wizard.summary.completed")}</p>
              <div className="mt-4 h-3 overflow-hidden rounded-pill bg-surface-2"><div className="h-full rounded-pill bg-emerald-500 transition-[width] duration-base" style={{ width: `${Math.round((completed / fieldDefinitions.length) * 100)}%` }} /></div>
              <p className="mt-6 rounded-card bg-gold-100 p-4 text-small text-ink-700">{t("wizard.calibration")}</p>
            </div>
          </aside>
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface px-4 pb-[env(safe-area-inset-bottom)] pt-3 lg:static lg:mx-auto lg:max-w-7xl lg:border-0 lg:bg-transparent lg:px-6 lg:pb-0" aria-label={t("wizard.actions.label")}>
        <div className="mx-auto flex max-w-3xl gap-3 lg:justify-end">
          <button type="button" disabled={currentStep === 0} onClick={back} className="h-12 flex-1 rounded-input border border-line bg-surface px-6 font-medium text-ink-900 disabled:opacity-50 lg:flex-none">{t("wizard.actions.back")}</button>
          <button type="button" onClick={next} className="h-12 flex-1 rounded-input bg-emerald-600 px-6 font-medium text-on-primary lg:flex-none">{currentStep === 5 ? t("wizard.actions.viewResult") : t("wizard.actions.next")}</button>
        </div>
      </nav>
    </div>
  );
}
