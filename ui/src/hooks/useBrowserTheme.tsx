import { createContext, useContext, type ReactNode } from "react";
import { useTheme } from "ahooks";

const LOCAL_STORAGE_KEY = "certimate-ui-theme";
if (!localStorage.getItem(LOCAL_STORAGE_KEY)) {
  localStorage.setItem(LOCAL_STORAGE_KEY, "dark");
}

export interface UseBrowserThemeReturns {
  theme: "light" | "dark";
  themeMode: "light" | "dark" | "system";
  setThemeMode: (mode: "light" | "dark" | "system") => void;
}

const BrowserThemeContext = createContext<UseBrowserThemeReturns | null>(null);

export const BrowserThemeProvider = ({ children }: { children: ReactNode }) => {
  const theme = useTheme({ localStorageKey: LOCAL_STORAGE_KEY });

  return <BrowserThemeContext.Provider value={theme}>{children}</BrowserThemeContext.Provider>;
};

const useBrowserTheme = (): UseBrowserThemeReturns => {
  const theme = useContext(BrowserThemeContext);
  if (!theme) {
    throw new Error("useBrowserTheme must be used within BrowserThemeProvider");
  }

  return theme;
};

export default useBrowserTheme;
