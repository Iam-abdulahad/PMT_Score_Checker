import { useTranslations } from "next-intl";

export type ThresholdTrackProps = {
  value: number;
  threshold: number;
  max: number;
  margin: number;
};

export function ThresholdTrack({ value, threshold, max, margin }: ThresholdTrackProps) {
  const t = useTranslations("result.thresholdTrack");
  const safeMax = Math.max(max, threshold, value, 1);
  const valuePosition = Math.min(100, Math.max(0, (value / safeMax) * 100));
  const thresholdPosition = Math.min(100, Math.max(0, (threshold / safeMax) * 100));

  return (
    <div className="relative pt-8" role="group" aria-label={t("aria", { threshold, margin })}>
      <div className="absolute left-0 right-0 top-0 text-small text-ink-700" aria-hidden="true">
        <span className="absolute -translate-x-1/2" style={{ left: `${thresholdPosition}%` }}>{t("limit")}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-pill bg-surface-2" role="meter" aria-label={t("meter")} aria-valuemin={0} aria-valuemax={safeMax} aria-valuenow={value}>
        <div className="h-full rounded-pill bg-emerald-500 transition-[width] duration-slow" style={{ width: `${valuePosition}%` }} />
      </div>
      <div className="absolute top-8 h-8 w-[2px] bg-gold-500" style={{ left: `${thresholdPosition}%` }} aria-hidden="true" />
    </div>
  );
}
