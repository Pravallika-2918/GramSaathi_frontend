import React from 'react';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="bg-green-800 text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-2xl">🌾</span>
          <span className="text-xl font-bold">GramSaathi</span>
        </div>
        <p className="text-green-200 text-sm mb-2">{t('tagline')}</p>
        <p className="text-green-300 text-xs">© 2024 GramSaathi. Empowering Rural India 🇮🇳</p>
      </div>
    </footer>
  );
};

export default Footer;