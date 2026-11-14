import React, { createContext, useContext, useState, useEffect } from 'react';
import viTranslations from '../locales/vi.json';
import enTranslations from '../locales/en.json';

const translations = {
  vi: viTranslations,
  en: enTranslations,
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return (
      localStorage.getItem('line_lang') ||
      localStorage.getItem('speaking_ai_lang') ||
      'vi'
    );
  });

  useEffect(() => {
    localStorage.setItem('line_lang', language);
    localStorage.setItem('speaking_ai_lang', language);
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'vi' ? 'en' : 'vi'));
  };

  const changeLanguage = (lang) => {
    if (lang === 'vi' || lang === 'en') {
      setLanguage(lang);
    }
  };

  const isEnMode = language === 'en';

  /**
   * Helper dịch đa ngôn ngữ theo đường dẫn key (ví dụ: t('nav.dashboard'))
   */
  const t = (path) => {
    const keys = path.split('.');
    let current = translations[language];

    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        // Fallback sang tiếng Việt nếu thiếu key
        let fallback = translations['vi'];
        for (const fKey of keys) {
          if (fallback && typeof fallback === 'object' && fKey in fallback) {
            fallback = fallback[fKey];
          } else {
            return path;
          }
        }
        return fallback;
      }
    }

    return current;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        isEnMode,
        toggleLanguage,
        changeLanguage,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage phải được sử dụng bên trong LanguageProvider');
  }
  return context;
};
