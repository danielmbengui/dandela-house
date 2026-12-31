"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { BASE_CURRENCY, CURRENCIES, pickRoomPrice } from "@/lib/currencies";
import { formatMoney } from "@/lib/format";
import {
  canPersistPreferences,
  readConsentClient,
  readStoredCurrencyClient,
  storeCurrencyClient,
} from "@/lib/preferences";

const CurrencyContext = createContext({
  currency: BASE_CURRENCY,
  currencies: [BASE_CURRENCY],
  setCurrency: () => {},
});

/** Garde le choix quand un changement de langue remonte le layout (jamais écrit côté serveur). */
let sessionCurrency = null;

/** @param {{ currencies?: string[], children: React.ReactNode }} props — devises ayant au moins un tarif */
export function CurrencyProvider({ currencies = [BASE_CURRENCY], children }) {
  /** Toujours la devise de base au 1er rendu (SSR = client) pour éviter une erreur d’hydratation. */
  const [currency, setCurrencyState] = useState(BASE_CURRENCY);

  useEffect(() => {
    let next = sessionCurrency;
    if (!next && canPersistPreferences(readConsentClient())) {
      next = readStoredCurrencyClient();
    }
    if (next && CURRENCIES[next]) {
      setCurrencyState(next);
    }
  }, []);

  const setCurrency = useCallback((next) => {
    if (!CURRENCIES[next]) return;
    sessionCurrency = next;
    setCurrencyState(next);
    if (canPersistPreferences(readConsentClient())) storeCurrencyClient(next);
  }, []);

  /** Une devise mémorisée peut ne plus avoir de tarif. */
  const active = currencies.includes(currency) ? currency : BASE_CURRENCY;
  const value = useMemo(
    () => ({ currency: active, currencies, setCurrency }),
    [active, currencies, setCurrency],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

/**
 * Renvoie `priceOf(room)` : tarif dans la devise choisie, ou dans celle disponible avec une mention.
 */
export function useRoomPricing() {
  const { currency } = useCurrency();
  const t = useTranslations("currency");

  return useCallback(
    (room) => {
      const picked = pickRoomPrice(room, currency);
      if (!picked) return null;
      const note = picked.matches
        ? null
        : picked.isOnly
          ? t("onlyAvailable")
          : t("notAvailable", { currency });
      return { ...picked, text: formatMoney(picked.price, CURRENCIES[picked.code]), note };
    },
    [currency, t],
  );
}
