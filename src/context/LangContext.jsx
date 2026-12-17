/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState } from "react";
import translations from "./translations.js";

const LangContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => localStorage.getItem("kdLanguage") || "en");

  useEffect(() => {
    localStorage.setItem("kdLanguage", language);
    document.documentElement.lang = language === "mr" ? "mr" : "en";
  }, [language]);

  const toggleLanguage = (lang) => setLanguage(lang);

  const t = (key) => {
    return translations[language]?.[key] || key;
  };

  return (
    <LangContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLanguage = () => useContext(LangContext);
