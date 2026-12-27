import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["pt", "fr", "en"],
  defaultLocale: "pt",
  localeDetection: false,
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/legal/terms": "/legal/terms",
    "/legal/privacy": "/legal/privacy",
    "/tourist-com": {
      fr: "/tourist-com",
      en: "/tourist-com",
      pt: "/tourist-com",
    },
    "/rooms/[uid]": "/rooms/[uid]",
  },
});

export const localeFlags = {
  pt: "/images/flags/flag-ao.png",
  fr: "/images/flags/flag-fr.png",
  en: "/images/flags/flag-gb.png",
};
