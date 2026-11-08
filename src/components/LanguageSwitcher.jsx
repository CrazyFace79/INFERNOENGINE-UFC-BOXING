import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';

const LanguageSwitcher = () => {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleLanguage}
      aria-label={t('toggleLanguage')}
    >
      <motion.div
        key={language}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2 }}
        className="flex items-center justify-center"
      >
        <span className="text-slate-400 font-bold w-5 h-5 flex items-center justify-center">
          {language.toUpperCase()}
        </span>
      </motion.div>
    </Button>
  );
};

export default LanguageSwitcher;