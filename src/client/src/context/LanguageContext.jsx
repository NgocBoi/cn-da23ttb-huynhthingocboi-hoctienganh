import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import api from '../api/axios';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const { user } = useAuth();
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('speakai_language') || user?.language || 'vi';
  });

  useEffect(() => {
    if (user?.language && user.language !== language && !localStorage.getItem('speakai_language_manual')) {
      setLanguageState(user.language);
    }
  }, [user]);

  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem('speakai_language', lang);
    localStorage.setItem('speakai_language_manual', 'true');
    if (user) {
      api.put('/users/profile', { language: lang }).catch(() => {});
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, isVi: language === 'vi' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
