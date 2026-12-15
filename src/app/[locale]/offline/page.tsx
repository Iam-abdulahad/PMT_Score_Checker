import { WifiOff } from "lucide-react";
import { setRequestLocale, getTranslations } from "next-intl/server";

export default async function OfflinePage({ params }: { params: Promise<{ locale: "bn" | "en" }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("offline");

  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-4 text-center">
      <section>
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-pill bg-emerald-100 text-emerald-700"><WifiOff size={24} /></div>
        <h1 className="mt-4 text-h1 font-semibold text-ink-950">{t("title")}</h1>
        <p className="mt-4 text-body text-ink-700">{t("text")}</p>
      </section>
    </main>
  );
}
