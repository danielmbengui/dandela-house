import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getMessages, getTimeZone, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { AppProviders } from "@/components/providers/AppProviders";
import DocumentLang from "@/components/providers/DocumentLang";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { fetchEntityLocation } from "@/lib/api/location";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {
      title: "DANDELA House",
    };
  }

  const messages = (await import(`@/messages/${locale}.json`)).default;

  return {
    title: messages.meta.title,
    description: messages.meta.description,
  };
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const timeZone = await getTimeZone();
  const entityLocation = await fetchEntityLocation(locale);

  return (
    <AppProviders locale={locale} messages={messages} timeZone={timeZone}>
      <DocumentLang locale={locale} />
      <SiteHeader
        partnerBadges={entityLocation?.partnerBadges ?? []}
        airbnbHref={entityLocation?.airbnbHref ?? null}
      />
      <main className="w-full max-w-full overflow-x-clip pt-16 md:pt-[76px]">
        {children}
      </main>
      <SiteFooter location={entityLocation} />
    </AppProviders>
  );
}
