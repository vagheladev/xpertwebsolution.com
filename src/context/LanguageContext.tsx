"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Language, translations, Translations } from "@/data/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: translations.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  // Sync with URL or localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const path = window.location.pathname;
    const segments = path.split("/").filter(Boolean);
    const first = segments[0] as Language;

    if (first === "en" || first === "hi" || first === "gu") {
      setLanguageState(first);
      localStorage.setItem("xws_lang", first);
      document.cookie = `xws_locale=${first};path=/;max-age=31536000`;
    } else {
      const saved = localStorage.getItem("xws_lang") as Language;
      if (saved && (saved === "en" || saved === "hi" || saved === "gu")) {
        setLanguageState(saved);
      }
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("xws_lang", lang);
      document.cookie = `xws_locale=${lang};path=/;max-age=31536000`;

      // Update URL to match locale-based path e.g. /hi, /gu, /en
      const path = window.location.pathname;
      const segments = path.split("/").filter(Boolean);
      let targetSegments = segments;

      if (segments.length > 0 && (segments[0] === "en" || segments[0] === "hi" || segments[0] === "gu")) {
        targetSegments = segments.slice(1);
      }

      const newPath = targetSegments.length > 0 ? `/${lang}/${targetSegments.join("/")}` : `/${lang}`;
      window.history.pushState({}, "", newPath);
    }
  };

  const t = translations[language] || translations.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
