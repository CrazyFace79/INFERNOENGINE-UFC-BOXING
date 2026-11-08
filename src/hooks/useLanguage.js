import React, { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageContext } from '@/contexts/LanguageContext';

export const useLanguage = () => {
  const { t } = useTranslation();
  const context = useContext(LanguageContext);
  
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }

  return { ...context, t };
};