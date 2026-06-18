import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import API from '../api/axios';

const LandingPage = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ totalSchemes: 0, totalUsers: 0, totalCategories: 0 });

  useEffect(() => {
    API.get('/analytics/stats').then(({ data }) => {
      if (data.success) setStats(data.stats);
    }).catch(() => {});
  }, []);

  const features = [
    { icon: '🎯', title: 'Smart Eligibility Checker', desc: 'Find schemes you qualify for based on your profile' },
    { icon: '🤖', title: 'AI Chatbot Assistant', desc: 'Get answers in Telugu, Hindi, Tamil & English' },
    { icon: '📚', title: 'Scholarship Finder', desc: 'Discover education scholarships matching your profile' },
    { icon: '🌾', title: 'Agriculture Support', desc: 'Plant disease detection and fertilizer recommendations' },
    { icon: '📍', title: 'Nearby Service Centers', desc: 'Find MeeSeva, hospitals, banks near you' },
    { icon: '📄', title: 'Document Checklist', desc: 'Know exactly which documents you need' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="text-6xl mb-4">🌾</div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">{t('welcome')}</h1>
          <p className="text-xl md:text-2xl text-green-100 mb-8">{t('tagline')}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="flex items-center justify-center gap-2 bg-white text-green-700 font-bold px-8 py-4 rounded-2xl hover:bg-green-50 transition text-lg shadow-lg">
              {t('register')} <FiArrowRight />
            </Link>
            <Link to="/login" className="flex items-center justify-center gap-2 border-2 border-white text-white font-bold px-8 py-4 rounded-2xl hover:bg-green-600 transition text-lg">
              {t('login')}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 px-4 shadow-sm">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { label: 'Government Schemes', value: stats.totalSchemes + '+' },
            { label: 'Active Users', value: stats.totalUsers + '+' },
            { label: 'Categories', value: stats.totalCategories + '+' },
            { label: 'Languages', value: '4' },
          ].map((s, i) => (
            <div key={i} className="p-4">
              <div className="text-3xl font-bold text-green-700">{s.value}</div>
              <div className="text-gray-500 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Everything You Need</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition border border-gray-100">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="font-bold text-gray-800 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Language Support */}
      <section className="py-16 px-4 bg-green-700 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Available in 4 Languages</h2>
        <div className="flex flex-wrap justify-center gap-4 mt-6">
          {['English', 'हिंदी', 'తెలుగు', 'தமிழ்'].map((lang) => (
            <span key={lang} className="bg-green-600 px-6 py-3 rounded-full text-lg font-semibold border border-green-400">
              {lang}
            </span>
          ))}
        </div>
        <p className="mt-6 text-green-200">Voice input and text-to-speech supported in all languages</p>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-white text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Start Finding Your Benefits Today</h2>
        <p className="text-gray-500 mb-8 max-w-xl mx-auto">Register once, and we'll automatically match you with all eligible government schemes and scholarships.</p>
        <Link to="/register" className="inline-flex items-center gap-2 bg-green-600 text-white font-bold px-10 py-4 rounded-2xl hover:bg-green-700 transition text-lg shadow-lg">
          Get Started Free <FiArrowRight />
        </Link>
      </section>
    </div>
  );
};

export default LandingPage;