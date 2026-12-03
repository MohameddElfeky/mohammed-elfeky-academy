"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { dictionary, type Locale } from "@/lib/i18n";

interface ThemeContextValue {
  dark: boolean;
  toggleTheme: () => void;
  locale: Locale;
  toggleLocale: () => void;
  t: (typeof dictionary)["ar"] | (typeof dictionary)["en"];
  soundMuted: boolean;
  soundVolume: number;
  setSoundMuted: (muted: boolean) => void;
  setSoundVolume: (vol: number) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [locale, setLocale] = useState<Locale>("ar");
  const [soundMuted, setSoundMutedState] = useState(false);
  const [soundVolume, setSoundVolumeState] = useState(0.7);

  useEffect(() => {
    const savedTheme = localStorage.getItem("elfeky_theme");
    if (savedTheme === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
    const savedLocale = localStorage.getItem("elfeky_locale") as Locale | null;
    if (savedLocale === "en" || savedLocale === "ar") {
      setLocale(savedLocale);
      document.documentElement.lang = savedLocale;
      document.documentElement.dir = savedLocale === "ar" ? "rtl" : "ltr";
    }
    const savedMuted = localStorage.getItem("elfeky_sound_muted");
    if (savedMuted === "true") setSoundMutedState(true);
    const savedVol = localStorage.getItem("elfeky_sound_volume");
    if (savedVol) {
      const parsed = Number(savedVol);
      if (!Number.isNaN(parsed)) setSoundVolumeState(parsed);
    }
  }, []);

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("elfeky_theme", next ? "dark" : "light");
      return next;
    });
  };

  const toggleLocale = () => {
    setLocale((prev) => {
      const next: Locale = prev === "ar" ? "en" : "ar";
      document.documentElement.lang = next;
      document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
      localStorage.setItem("elfeky_locale", next);
      return next;
    });
  };

  const setSoundMuted = (muted: boolean) => {
    setSoundMutedState(muted);
    localStorage.setItem("elfeky_sound_muted", String(muted));
  };

  const setSoundVolume = (vol: number) => {
    setSoundVolumeState(vol);
    localStorage.setItem("elfeky_sound_volume", String(vol));
  };

  return (
    <ThemeContext.Provider
      value={{
        dark,
        toggleTheme,
        locale,
        toggleLocale,
        t: dictionary[locale],
        soundMuted,
        soundVolume,
        setSoundMuted,
        setSoundVolume,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAcademyTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useAcademyTheme must be used inside ThemeProvider");
  }
  return ctx;
}
