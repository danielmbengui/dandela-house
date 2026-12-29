"use client";

import { NextIntlClientProvider } from "next-intl";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { CurrencyProvider } from "./CurrencyProvider";
import { ThemeModeProvider } from "./ThemeModeProvider";
import PreferencesConsent from "./PreferencesConsent";
import { QueryProvider } from "./QueryProvider";

export function AppProviders({ locale, messages, timeZone, currencies, children }) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone={timeZone}>
      <QueryProvider>
        <AppRouterCacheProvider options={{ key: "mui" }}>
          <ThemeModeProvider>
            <CurrencyProvider currencies={currencies}>
              {children}
              <PreferencesConsent />
            </CurrencyProvider>
          </ThemeModeProvider>
        </AppRouterCacheProvider>
      </QueryProvider>
    </NextIntlClientProvider>
  );
}
