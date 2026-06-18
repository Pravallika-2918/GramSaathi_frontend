import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import SchemeCard from '../components/common/SchemeCard';
import { FiBookmark, FiList, FiMessageCircle, FiMapPin, FiSun, FiBookOpen } from 'react-icons/fi';

const DashboardPage = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/users/dashboard').then(({ data }) => {
      if (data.success) setDashboard(data.dashboard);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><Loader size="lg" text="Loading dashboard..." /></div>;

  const quickLinks = [
    { to: '/eligibility', icon: <FiList className="w-6 h-6" />, label: 'Check Eligibility', color: 'bg-green-100 text-green-700' },
    { to: '/chatbot', icon: <FiMessageCircle className="w-6 h-6" />, label: 'AI Assistant', color: 'bg-blue-100 text-blue-700' },
    { to: '/scholarships', icon: <FiBookOpen className="w-6 h-6" />, label: 'Scholarships', color: 'bg-purple-100 text-purple-700' },
    { to: '/agriculture', icon: <FiSun className="w-6 h-6" />, label: 'Agriculture', color: 'bg-yellow-100 text-yellow-700' },
    { to: '/service-centers', icon: <FiMapPin className="w-6 h-6" />, label: 'Service Centers', color: 'bg-red-100 text-red-700' },
    { to: '/documents', icon: <FiBookmark className="w-6 h-6" />, label: 'My Documents', color: 'bg-indigo-100 text-indigo-700' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-3xl p-6 mb-8 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-3xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{t('hello')}, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-green-100">{user?.district}, {user?.state} • {user?.occupation}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white bg-opacity-20 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold">{dashboard?.stats?.eligibleSchemesCount || 0}</div>
            <div className="text-xs text-green-100">Eligible Schemes</div>
          </div>
          <div className="bg-white bg-opacity-20 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold">{dashboard?.stats?.savedSchemesCount || 0}</div>
            <div className="text-xs text-green-100">Saved Schemes</div>
          </div>
          <div className="bg-white bg-opacity-20 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold">{dashboard?.stats?.savedScholarshipsCount || 0}</div>
            <div className="text-xs text-green-100">Scholarships</div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {quickLinks.map((link) => (
          <Link key={link.to} to={link.to}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100">
            <div className={`p-3 rounded-xl ${link.color}`}>{link.icon}</div>
            <span className="text-xs font-medium text-gray-700 text-center">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Recommended Schemes */}
      {dashboard?.recommendations?.schemes?.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">🎯 {t('recommendedSchemes')}</h2>
            <Link to="/eligibility" className="text-green-600 text-sm font-medium hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboard.recommendations.schemes.slice(0, 3).map((scheme) => (
              <SchemeCard key={scheme._id} scheme={scheme} showEligibility />
            ))}
          </div>
        </div>
      )}

      {/* Agriculture Schemes for Farmers */}
      {dashboard?.recommendations?.agricultureSchemes?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">🌾 Agriculture Schemes for You</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboard.recommendations.agricultureSchemes.slice(0, 2).map((scheme) => (
              <div key={scheme._id} className="bg-white rounded-2xl shadow-md p-5 border border-gray-100">
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">{scheme.type}</span>
                <h3 className="font-bold text-gray-800 mt-2 mb-1">{scheme.name}</h3>
                <p className="text-gray-500 text-sm mb-3">{scheme.description}</p>
                <div className="bg-green-50 p-2 rounded-lg">
                  <p className="text-xs text-green-700"><strong>Benefits:</strong> {scheme.benefits}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved Schemes */}
      {dashboard?.savedSchemes?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">🔖 {t('savedSchemes')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboard.savedSchemes.map((scheme) => (
              <SchemeCard key={scheme._id} scheme={scheme} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Searches */}
      {dashboard?.recentSearches?.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-3">🔍 {t('recentSearches')}</h2>
          <div className="flex flex-wrap gap-2">
            {dashboard.recentSearches.map((search, i) => (
              <Link key={i} to={`/schemes?search=${search}`}
                className="bg-gray-100 hover:bg-green-100 text-gray-700 hover:text-green-700 px-4 py-2 rounded-full text-sm transition">
                {search}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;