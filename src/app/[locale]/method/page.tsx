import { setRequestLocale, getTranslations } from "next-intl/server";

export default async function MethodPage({ params }: { params: Promise<{ locale: "bn" | "en" }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("method");

  return (
    <main className="min-h-dvh bg-paper px-4 py-8 sm:px-6">
      <article className="mx-auto max-w-3xl">
        <h1 className="text-h1 font-semibold text-ink-950">{t("title")}</h1>
        <p className="mt-6 text-body leading-relaxed text-ink-700">{t("intro")}</p>
        <section className="mt-6 rounded-card border border-line bg-surface p-6">
          <h2 className="text-h2 font-semibold text-ink-950">{t("configTitle")}</h2>
          <p className="mt-4 text-body text-ink-700">{t("configText")}</p>
          <p className="mt-4 text-small text-ink-700">{t("limitation")}</p>
        </section>
      </article>
    </main>
  );
}
