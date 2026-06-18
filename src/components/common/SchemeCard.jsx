import React, { useState } from 'react';
import { FiBookmark, FiExternalLink, FiCheckCircle, FiXCircle, FiFileText } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const SchemeCard = ({ scheme, showEligibility = false }) => {
  const { t } = useTranslation();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.post(`/users/save-scheme/${scheme._id}`);
      setSaved(data.saved);
      toast.success(data.message);
    } catch {
      toast.error('Please login to save schemes');
    } finally {
      setSaving(false);
    }
  };

  const categoryColors = {
    Agriculture: 'bg-green-100 text-green-700',
    Education: 'bg-blue-100 text-blue-700',
    Healthcare: 'bg-red-100 text-red-700',
    Housing: 'bg-yellow-100 text-yellow-700',
    Employment: 'bg-purple-100 text-purple-700',
    'Women & Child': 'bg-pink-100 text-pink-700',
    'Social Welfare': 'bg-orange-100 text-orange-700',
    Financial: 'bg-indigo-100 text-indigo-700',
    'Rural Development': 'bg-teal-100 text-teal-700',
    Other: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group">
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${categoryColors[scheme.category] || 'bg-gray-100 text-gray-700'}`}>
              {scheme.category}
            </span>
            {showEligibility && (
              <span className={`ml-2 text-xs font-semibold px-2 py-1 rounded-full ${scheme.isEligible ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                {scheme.isEligible ? (
                  <span className="flex items-center gap-1"><FiCheckCircle className="w-3 h-3" /> {t('eligible')}</span>
                ) : (
                  <span className="flex items-center gap-1"><FiXCircle className="w-3 h-3" /> {t('notEligible')}</span>
                )}
              </span>
            )}
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`p-2 rounded-full transition ${saved ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-green-600'}`}
            title={t('saveScheme')}
          >
            <FiBookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Title */}
        <h3 className="font-bold text-gray-800 text-base mb-2 line-clamp-2 group-hover:text-green-700 transition">
          {scheme.schemeName}
        </h3>

        {/* Description */}
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">{scheme.description}</p>

        {/* Benefits */}
        {scheme.benefits && (
          <div className="bg-green-50 rounded-lg p-2 mb-3">
            <p className="text-xs font-semibold text-green-700 mb-1">{t('benefits')}:</p>
            <p className="text-xs text-green-600 line-clamp-2">{scheme.benefits}</p>
          </div>
        )}

        {/* Deadline & Ministry */}
        <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
          {scheme.applicationDeadline && (
            <span>📅 {scheme.applicationDeadline}</span>
          )}
          {scheme.ministry && (
            <span className="truncate ml-2">🏛️ {scheme.ministry}</span>
          )}
        </div>

        {/* Ineligibility reasons */}
        {showEligibility && !scheme.isEligible && scheme.ineligibilityReasons?.length > 0 && (
          <div className="bg-red-50 rounded-lg p-2 mb-3">
            <p className="text-xs font-semibold text-red-600 mb-1">Why not eligible:</p>
            {scheme.ineligibilityReasons.map((r, i) => (
              <p key={i} className="text-xs text-red-500">• {r}</p>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            to={`/schemes/${scheme._id}`}
            className="flex-1 flex items-center justify-center gap-1 bg-green-600 text-white py-2 px-3 rounded-xl text-sm font-medium hover:bg-green-700 transition"
          >
            <FiFileText className="w-4 h-4" /> View Details
          </Link>
          {scheme.applicationLink && (
            <a
              href={scheme.applicationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 border border-green-600 text-green-600 py-2 px-3 rounded-xl text-sm font-medium hover:bg-green-50 transition"
            >
              <FiExternalLink className="w-4 h-4" /> {t('applyNow')}
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default SchemeCard;