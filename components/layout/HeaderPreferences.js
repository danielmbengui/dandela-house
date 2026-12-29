"use client";

import { useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Box, ButtonBase, ListItemIcon, Menu, MenuItem, Stack } from "@mui/material";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeFlags, routing } from "@/i18n/routing";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useThemeMode } from "@/components/providers/ThemeModeProvider";
import { CURRENCIES } from "@/lib/currencies";

function Flag({ locale }) {
  return (
    <Image
      src={localeFlags[locale]}
      alt=""
      width={22}
      height={15}
      style={{ width: 22, height: 15, objectFit: "cover", borderRadius: 2, display: "block" }}
    />
  );
}

const menuPaperSx = {
  mt: 1,
  minWidth: 168,
  borderRadius: "14px",
  bgcolor: "var(--card-color)",
  backgroundImage: "none",
  color: "var(--font-color)",
  border: "1px solid var(--border)",
  boxShadow: "0 20px 50px -24px rgba(0,0,0,0.45)",
};

function PreferenceMenu({ id, label, trigger, buttonSx, options, value, onSelect }) {
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);

  return (
    <>
      <ButtonBase
        id={`${id}-button`}
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={buttonSx}
      >
        {trigger}
      </ButtonBase>
      <Menu
        id={`${id}-menu`}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        disableScrollLock
        slotProps={{
          paper: { sx: menuPaperSx },
          list: { "aria-labelledby": `${id}-button` },
        }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === value}
            onClick={() => {
              setAnchor(null);
              if (option.value !== value) onSelect(option.value);
            }}
            sx={{ fontSize: 15, minHeight: 44 }}
          >
            <ListItemIcon sx={{ color: "inherit", fontWeight: 600, minWidth: "44px !important" }}>
              {option.icon}
            </ListItemIcon>
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/** Thème, langue et devise, dans la barre du haut. */
export default function HeaderPreferences({ borderColor }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const { mode, setMode } = useThemeMode();
  const { currency, currencies, setCurrency } = useCurrency();
  const isDark = mode === "dark";
  const themeLabel = t(isDark ? "theme.toLight" : "theme.toDark");

  const buttonSx = {
    height: 40,
    minWidth: 40,
    px: 0.75,
    borderRadius: "13px",
    border: `1px solid ${borderColor}`,
    color: "inherit",
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 600,
    transition: "background-color 200ms ease",
    "&:hover": { bgcolor: "color-mix(in srgb, currentColor 10%, transparent)" },
    "&.Mui-focusVisible": { outline: "2px solid currentColor", outlineOffset: 2 },
  };

  return (
    <Stack direction="row" sx={{ gap: 0.75, flexShrink: 0 }}>
      <ButtonBase
        aria-label={themeLabel}
        title={themeLabel}
        onClick={() => setMode(isDark ? "light" : "dark")}
        sx={buttonSx}
      >
        {isDark ? (
          <LightModeOutlinedIcon sx={{ fontSize: 20 }} />
        ) : (
          <DarkModeOutlinedIcon sx={{ fontSize: 20 }} />
        )}
      </ButtonBase>

      <PreferenceMenu
        id="header-language"
        label={`${t("nav.language")} : ${t(`languages.${locale}`)}`}
        trigger={<Flag locale={locale} />}
        buttonSx={buttonSx}
        value={locale}
        // `params` requis pour les routes dynamiques (ex. /rooms/[uid]).
        onSelect={(next) => router.replace({ pathname, params }, { locale: next })}
        options={routing.locales.map((loc) => ({
          value: loc,
          label: t(`languages.${loc}`),
          icon: <Flag locale={loc} />,
        }))}
      />

      {currencies.length > 1 ? (
        <PreferenceMenu
          id="header-currency"
          label={`${t("currency.label")} : ${t(`currency.names.${currency}`)}`}
          trigger={<Box component="span">{CURRENCIES[currency].symbol}</Box>}
          buttonSx={buttonSx}
          value={currency}
          onSelect={setCurrency}
          options={currencies.map((code) => ({
            value: code,
            label: t(`currency.names.${code}`),
            icon: CURRENCIES[code].symbol,
          }))}
        />
      ) : null}
    </Stack>
  );
}
