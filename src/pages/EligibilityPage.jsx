import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import API from '../api/axios';
import SchemeCard from '../components/common/SchemeCard';
import Loader from '../components/common/Loader';
import { FiCheckCircle } from 'react-icons/fi';

const CATEGORIES = ['All','Agriculture','Education','Healthcare','Housing','Employment','Women & Child','Social Welfare','Financial','Rural Development'];

const EligibilityPage = () => {
  const { t } = useTranslation();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [tab, setTab] = useState('eligible');
  const [total, setTotal] = useState(0);
  const [eligibleCount, setEligibleCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 12, ...(category && { category }) });
    API.get(`/schemes/eligible?${params}`).then(({ data }) => {
      if (data.success) {
        setSchemes(data.schemes);
        setTotal(data.total);
        setEligibleCount(data.eligibleCount);
        setTotalPages(data.totalPages);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [category, page]);

  const filtered = tab === 'eligible' ? schemes.filter(s => s.isEligible) : schemes.filter(s => !s.isEligible);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">{t('eligibility')}</h1>
        <p className="text-gray-500 text-sm">Schemes matched against your profile</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 rounded-2xl p-4 text-center">
          <div className="text-3xl font-bold text-green-700">{eligibleCount}</div>
          <div className="text-sm text-green-600">You're Eligible</div>
        </div>
        <div className="bg-red-50 rounded-2xl p-4 text-center">
          <div className="text-3xl font-bold text-red-500">{total - eligibleCount}</div>
          <div className="text-sm text-red-500">Not Eligible</div>
        </div>
        <div className="bg-blue-50 rounded-2xl p-4 text-center md:col-span-1 col-span-2">
          <div className="text-3xl font-bold text-blue-700">{total}</div>
          <div className="text-sm text-blue-600">Total Checked</div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((cat) => (
          <button key={cat} onClick={() => { setCategory(cat === 'All' ? '' : cat); setPage(1); }}
            className={`px-3 py-1 rounded-full text-xs font-medium transition ${(cat === 'All' ? !category : category === cat) ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('eligible')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${tab === 'eligible' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
          <FiCheckCircle /> {t('eligible')} ({eligibleCount})
        </button>
        <button onClick={() => setTab('notEligible')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${tab === 'notEligible' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
          {t('notEligible')} ({total - eligibleCount})
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader size="lg" text="Checking eligibility..." /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">{tab === 'eligible' ? '🎉' : '😔'}</div>
          <p className="text-gray-500">{tab === 'eligible' ? 'No eligible schemes found for current filters' : 'No ineligible schemes found'}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filtered.map((scheme) => <SchemeCard key={scheme._id} scheme={scheme} showEligibility />)}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40 hover:bg-gray-50">← Prev</button>
            <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40 hover:bg-gray-50">Next →</button>
          </div>
        </>
      )}
    </div>
  );
};

export default EligibilityPage;