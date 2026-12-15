"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LocaleToggle() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");

  function changeLocale(nextLocale: "bn" | "en") {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div className="inline-flex rounded-pill border border-line bg-surface p-1" aria-label="Locale">
      <button
        type="button"
        className="h-12 px-3 text-small rounded-pill data-[active=true]:bg-emerald-100 data-[active=true]:text-emerald-700"
        data-active={locale === "bn"}
        onClick={() => changeLocale("bn")}
      >
        {t("localeBn")}
      </button>
      <button
        type="button"
        className="h-12 px-3 text-small rounded-pill data-[active=true]:bg-emerald-100 data-[active=true]:text-emerald-700"
        data-active={locale === "en"}
        onClick={() => changeLocale("en")}
      >
        {t("localeEn")}
      </button>
    </div>
  );
}
