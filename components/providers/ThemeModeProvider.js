"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { buildMuiTheme } from "@/lib/muiTheme";
import {
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  canPersistPreferences,
  readConsentClient,
  normalizeThemeMode,
  readStoredThemeClient,
} from "@/lib/preferences";

const ThemeModeContext = createContext({
  mode: DEFAULT_THEME_MODE,
  setMode: () => {},
  resolvedMode: "light",
  setPreferencesPersistence: () => {},
});

/** Thème MUI identique SSR + 1er rendu client (toujours clair), puis prefs utilisateur si consentement. */
const SSR_MUI_MODE = "light";

/** Garde le choix quand un changement de langue remonte le layout (jamais écrit côté serveur). */
let sessionMode = null;

export function ThemeModeProvider({ children }) {
  const [mode, setModeState] = useState(() => sessionMode ?? DEFAULT_THEME_MODE);
  const [resolvedMode, setResolvedMode] = useState(() => sessionMode ?? SSR_MUI_MODE);
  const [muiMode, setMuiMode] = useState(() => sessionMode ?? SSR_MUI_MODE);
  const [persistPreferences, setPersistPreferences] = useState(false);

  const setPreferencesPersistence = useCallback((enabled) => {
    setPersistPreferences(enabled);
  }, []);

  useEffect(() => {
    const consent = readConsentClient();
    const persist = canPersistPreferences(consent);
    setPersistPreferences(persist);
    if (sessionMode) return;
    setModeState(persist ? readStoredThemeClient() : DEFAULT_THEME_MODE);
  }, []);

  useEffect(() => {
    const resolved = normalizeThemeMode(mode);
    document.documentElement.setAttribute("data-theme", resolved);
    if (persistPreferences) {
      window.localStorage.setItem(THEME_STORAGE_KEY, resolved);
    }
    setResolvedMode(resolved);
    setMuiMode(resolved);
  }, [mode, persistPreferences]);

  const muiTheme = useMemo(() => buildMuiTheme(muiMode), [muiMode]);

  const setMode = useCallback((next) => {
    sessionMode = normalizeThemeMode(next);
    setModeState(sessionMode);
  }, []);

  const value = useMemo(
    () => ({ mode, setMode, resolvedMode, setPreferencesPersistence }),
    [mode, setMode, resolvedMode, setPreferencesPersistence],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline enableColorScheme />
        {children}
      </MuiThemeProvider>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode() {
  return useContext(ThemeModeContext);
}
