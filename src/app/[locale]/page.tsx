import { ArrowRight, FileText, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleToggle } from "@/components/ui/locale-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default async function LandingPage({ params }: { params: Promise<{ locale: "bn" | "en" }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const c = await getTranslations("common");

  return (
    <div className="min-h-dvh bg-paper text-ink-900">
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4 sm:px-6" aria-label={c("brand")}>
          <span className="font-semibold text-ink-950">{c("brand")}</span>
          <div className="flex items-center gap-2">
            <LocaleToggle />
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-[clamp(28px,4vw,44px)] font-semibold leading-[1.35] text-ink-950">
              {t("title")}
            </h1>
            <div className="mx-auto mt-4 h-[2px] w-12 bg-gold-500" aria-hidden="true" />
            <p className="mt-4 text-body leading-relaxed text-ink-700">{t("valueProp")}</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a href={`/${locale}/check`} className="inline-flex h-12 items-center justify-center gap-2 rounded-input bg-emerald-600 px-6 font-medium text-on-primary">
                {t("checkScore")}
                <ArrowRight size={20} strokeWidth={1.5} />
              </a>
              <a href={`/${locale}/import`} className="inline-flex h-12 items-center justify-center gap-2 rounded-input border border-line bg-surface px-6 font-medium text-ink-900">
                <FileText size={20} strokeWidth={1.5} />
                {t("importPdf")}
              </a>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <span className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-emerald-100 px-4 text-small text-emerald-700"><LockKeyhole size={20} />{t("trustPrivate")}</span>
              <span className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-surface-2 px-4 text-small text-ink-700"><UserRound size={20} />{t("trustNoLogin")}</span>
              <span className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-gold-100 px-4 text-small text-ink-700"><ShieldCheck size={20} />{t("trustUnofficial")}</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <h2 className="text-[22px] font-semibold text-ink-950 sm:text-[30px]">{t("howTitle")}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((step) => (
              <article key={step} className="rounded-card border border-line bg-surface p-6 shadow-1">
                <span className="grid h-12 w-12 place-items-center rounded-pill bg-emerald-100 font-semibold text-emerald-700">{step}</span>
                <h3 className="mt-4 text-h3 font-semibold text-ink-950">{t(`step${step}Title`)}</h3>
                <p className="mt-2 text-body text-ink-700">{t(`step${step}Text`)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <h2 className="text-[22px] font-semibold text-ink-950 sm:text-[30px]">{t("faqTitle")}</h2>
          <div className="mt-4 border-y border-line">
            <details className="border-b border-line py-4">
              <summary className="min-h-12 cursor-pointer font-medium text-ink-900">{t("faqOfficialQuestion")}</summary>
              <p className="pb-4 text-body text-ink-700">{t("faqOfficialAnswer")}</p>
            </details>
            <details className="py-4">
              <summary className="min-h-12 cursor-pointer font-medium text-ink-900">{t("faqPrivacyQuestion")}</summary>
              <p className="pb-4 text-body text-ink-700">{t("faqPrivacyAnswer")}</p>
            </details>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 text-small text-ink-700 sm:px-6">
          <p>{c("disclaimer")}</p>
          <div className="mt-4 flex gap-6">
            <a className="underline" href={`/${locale}/method`}>{t("footerMethod")}</a>
            <a className="underline" href={`/${locale}/privacy`}>{t("footerPrivacy")}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
