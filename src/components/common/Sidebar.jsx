import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiHome, FiList, FiBookOpen, FiSun, FiMessageCircle,
  FiFileText, FiMapPin, FiUser, FiCheckSquare,
} from 'react-icons/fi';

const Sidebar = () => {
  const { t } = useTranslation();
  const location = useLocation();

  const links = [
    { to: '/dashboard', icon: <FiHome />, label: t('dashboard') },
    { to: '/schemes', icon: <FiList />, label: t('schemes') },
    { to: '/eligibility', icon: <FiCheckSquare />, label: t('eligibility') },
    { to: '/scholarships', icon: <FiBookOpen />, label: t('scholarships') },
    { to: '/agriculture', icon: <FiSun />, label: t('agriculture') },
    { to: '/chatbot', icon: <FiMessageCircle />, label: t('chatbot') },
    { to: '/documents', icon: <FiFileText />, label: t('documents') },
    { to: '/service-centers', icon: <FiMapPin />, label: t('serviceCenters') },
    { to: '/profile', icon: <FiUser />, label: t('profile') },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-56 min-h-screen bg-white border-r border-gray-100 shadow-sm pt-6 pb-10">
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className={`flex items-center gap-3 px-5 py-3 mx-2 rounded-xl text-sm font-medium transition-all ${
            location.pathname === link.to
              ? 'bg-green-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
          }`}
        >
          <span className="text-lg">{link.icon}</span>
          {link.label}
        </Link>
      ))}
    </aside>
  );
};

export default Sidebar;