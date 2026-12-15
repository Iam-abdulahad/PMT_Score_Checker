import { ShieldCheck } from "lucide-react";
import { setRequestLocale, getTranslations } from "next-intl/server";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: "bn" | "en" }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");

  return (
    <main className="min-h-dvh bg-paper px-4 py-8 sm:px-6">
      <article className="mx-auto max-w-3xl">
        <div className="grid h-12 w-12 place-items-center rounded-pill bg-emerald-100 text-emerald-700"><ShieldCheck size={24} /></div>
        <h1 className="mt-4 text-h1 font-semibold text-ink-950">{t("title")}</h1>
        <p className="mt-6 text-body leading-relaxed text-ink-700">{t("zeroCollection")}</p>
        <ul className="mt-6 grid list-disc gap-3 pl-6 text-body text-ink-700"><li>{t("local")}</li><li>{t("noIdentifiers")}</li><li>{t("reset")}</li></ul>
      </article>
    </main>
  );
}
