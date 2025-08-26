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

const THEMES = ["lavender-beige", "default", "rose-gold", "minty-fresh"];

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
  resolvedTheme?: string;
  themes: string[];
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
  defaultTheme = "lavender-beige",
  storageKey = "theme",
  attribute = "class",
  disableTransitionOnChange = false,
}: ThemeProviderProps) => {
  const [theme, setThemeState] = useState(() => getTheme(storageKey, defaultTheme));
  const [resolvedTheme, setResolvedTheme] = useState(() => getTheme(storageKey));

  const applyTheme = useCallback((themeValue: string) => {
    const d = document.documentElement;

    if (disableTransitionOnChange) {
      d.classList.add("no-transition");
    }

    // Remove all theme classes
    THEMES.forEach((t) => {
      d.classList.remove(`theme-${t}`);
    });

    if (attribute === "class") {
        d.classList.add(`theme-${themeValue}`);
    } else {
      d.setAttribute(attribute, `theme-${themeValue}`);
    }

    if (disableTransitionOnChange) {
      setTimeout(() => {
        d.classList.remove("no-transition");
      }, 0);
    }
  }, [attribute, disableTransitionOnChange]);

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
  
  // Set initial theme
  useEffect(() => {
    const storedTheme = getTheme(storageKey, defaultTheme);
    if(storedTheme) {
        setThemeState(storedTheme)
    }
  }, [defaultTheme, storageKey]);


  useEffect(() => {
    if(theme) {
      applyTheme(theme);
      setResolvedTheme(theme);
    }
  }, [theme, applyTheme]);

  const value = useMemo(
    () => ({
      theme: theme || defaultTheme,
      setTheme,
      resolvedTheme: resolvedTheme,
      themes: THEMES,
    }),
    [theme, setTheme, resolvedTheme, defaultTheme]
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