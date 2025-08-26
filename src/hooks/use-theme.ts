// Inspired by https://github.com/pacocoursey/next-themes/blob/main/src/index.tsx
"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useMemo,
} from "react";

type Theme = "light" | "dark" | "system";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: string;
  storageKey?: string;
  enableSystem?: boolean;
  attribute?: string;
  disableTransitionOnChange?: boolean;
};

type ThemeProviderState = {
  theme: string;
  setTheme: (theme: string) => void;
  forcedTheme?: string;
  resolvedTheme?: string;
  themes: string[];
  systemTheme?: "light" | "dark";
};

const ThemeContext = createContext<ThemeProviderState | undefined>(undefined);

const MEDIA = "(prefers-color-scheme: dark)";

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
};

export const ThemeProvider = ({
  children,
  defaultTheme = "system",
  storageKey = "theme",
  enableSystem = true,
  attribute = "data-theme",
  disableTransitionOnChange = false,
}: ThemeProviderProps) => {
  const [theme, setThemeState] = useState(() => getTheme(storageKey, defaultTheme));
  const [resolvedTheme, setResolvedTheme] = useState(() => getTheme(storageKey));
  const themes = useMemo(() => ["light", "dark"], []);

  const applyTheme = useCallback((themeValue: string) => {
    let newTheme = themeValue;
    if (newTheme === "system" && enableSystem) {
      const mediaQuery = window.matchMedia(MEDIA);
      newTheme = mediaQuery.matches ? "dark" : "light";
    }

    const d = document.documentElement;
    if (disableTransitionOnChange) {
      d.classList.add("no-transition");
    }

    if (attribute === "class") {
      d.classList.remove(...themes.map(t => `theme-${t}`));
      d.classList.add(`theme-${newTheme}`);
      const isDark = newTheme.includes("dark"); // simple check
      if (isDark) {
        d.classList.add("dark");
      } else {
        d.classList.remove("dark");
      }
    } else {
      d.setAttribute(attribute, newTheme);
    }
    
    if (disableTransitionOnChange) {
      setTimeout(() => {
        d.classList.remove("no-transition");
      }, 0);
    }
  }, [attribute, disableTransitionOnChange, enableSystem, themes]);
  
  const setTheme = useCallback(
    (newTheme: string) => {
      try {
        localStorage.setItem(storageKey, newTheme);
      } catch (e) {
        // Unsupported
      }
      setThemeState(newTheme);
    },
    [storageKey]
  );
  
  useEffect(() => {
    applyTheme(theme);
  }, [theme, applyTheme]);


  const handleMediaQuery = useCallback(
    (e: MediaQueryListEvent | MediaQueryList) => {
      const newSystemTheme = e.matches ? "dark" : "light";
      if (theme === "system" && enableSystem) {
        applyTheme("system");
        setResolvedTheme(newSystemTheme);
      }
    },
    [theme, enableSystem, applyTheme]
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(MEDIA);
    mediaQuery.addEventListener("change", handleMediaQuery);
    handleMediaQuery(mediaQuery);

    return () => mediaQuery.removeEventListener("change", handleMediaQuery);
  }, [handleMediaQuery]);


  const value = useMemo(
    () => ({
      theme,
      setTheme,
      resolvedTheme: resolvedTheme,
      themes: enableSystem ? [...themes, "system"] : themes,
      systemTheme: (enableSystem ? resolvedTheme : undefined) as "light" | "dark" | undefined,
    }),
    [theme, setTheme, resolvedTheme, enableSystem, themes]
  );

  return (
    <ThemeContext.Provider value={value}>
      <style>{`
        .no-transition * {
          transition: none !important;
        }
      `}</style>
      {children}
    </ThemeContext.Provider>
  );
};

const getTheme = (key: string, fallback?: string) => {
  if (typeof window === "undefined") return undefined;
  let theme;
  try {
    theme = localStorage.getItem(key) || undefined;
  } catch (e) {
    // Unsupported
  }
  return theme || fallback;
};
