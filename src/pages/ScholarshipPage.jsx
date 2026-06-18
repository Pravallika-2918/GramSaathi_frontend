import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import SearchBar from '../components/common/SearchBar';
import { FiExternalLink, FiBookmark } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ScholarshipPage = () => {
  const { t } = useTranslation();
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ search: '', category: '', gender: '', sort: 'amount_desc' });

  const CATEGORIES = ['Pre-Matric', 'Post-Matric', 'Merit', 'Means-cum-Merit', 'Fellowship', 'Other'];

  useEffect(() => {
    setLoading(true);
    const [sortBy, sortOrder] = filters.sort.split('_');
    const params = new URLSearchParams({
      page, limit: 12, sortBy, sortOrder,
      ...(filters.search && { search: filters.search }),
      ...(filters.category && { category: filters.category }),
      ...(filters.gender && { gender: filters.gender }),
    });
    API.get(`/scholarships?${params}`).then(({ data }) => {
      if (data.success) { setScholarships(data.scholarships); setTotal(data.total); setTotalPages(data.totalPages); }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [filters, page]);

  const handleMatchForMe = async () => {
    setLoading(true);
    try {
      const { data } = await API.post('/scholarships/match');
      if (data.success) { setScholarships(data.scholarships); setTotal(data.count); }
    } catch { toast.error('Login required'); } finally { setLoading(false); }
  };

  const handleSave = async (id) => {
    try {
      const { data } = await API.post(`/users/save-scholarship/${id}`);
      toast.success(data.message);
    } catch { toast.error('Login required'); }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{t('scholarships')}</h1>
          <p className="text-gray-500 text-sm">{total} scholarships available</p>
        </div>
        <button onClick={handleMatchForMe}
          className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-700 transition">
          🎯 Match For Me
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 space-y-3">
        <SearchBar onSearch={(q) => { setFilters(f => ({ ...f, search: q })); setPage(1); }} placeholder="Search scholarships..." />
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setFilters(f => ({ ...f, category: '' })); setPage(1); }}
              className={`px-3 py-1 rounded-full text-xs font-medium ${!filters.category ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}>All</button>
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => { setFilters(f => ({ ...f, category: cat })); setPage(1); }}
                className={`px-3 py-1 rounded-full text-xs font-medium ${filters.category === cat ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat}</button>
            ))}
          </div>
          <select value={filters.gender} onChange={(e) => { setFilters(f => ({ ...f, gender: e.target.value })); setPage(1); }}
            className="px-3 py-1 border border-gray-300 rounded-xl text-xs focus:outline-none ml-auto">
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          <select value={filters.sort} onChange={(e) => { setFilters(f => ({ ...f, sort: e.target.value })); setPage(1); }}
            className="px-3 py-1 border border-gray-300 rounded-xl text-xs focus:outline-none">
            <option value="amount_desc">Highest Amount</option>
            <option value="amount_asc">Lowest Amount</option>
            <option value="createdAt_desc">Newest</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader size="lg" /></div>
      ) : scholarships.length === 0 ? (
        <div className="text-center py-20"><div className="text-5xl mb-4">📚</div><p className="text-gray-500">{t('noResults')}</p></div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {scholarships.map((s) => (
              <div key={s._id} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-semibold">{s.category}</span>
                  <button onClick={() => handleSave(s._id)} className="text-gray-400 hover:text-purple-600 transition">
                    <FiBookmark className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-bold text-gray-800 mb-2 line-clamp-2">{s.name}</h3>
                <div className="bg-purple-50 rounded-xl p-3 mb-3">
                  <p className="text-2xl font-bold text-purple-700">₹{s.amount.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-purple-500">per year</p>
                </div>
                {s.description && <p className="text-gray-500 text-sm mb-3 line-clamp-2">{s.description}</p>}
                <div className="space-y-1 mb-4">
                  {s.eligibility?.maxFamilyIncome < 999999999 && (
                    <p className="text-xs text-gray-500">💰 Max Family Income: ₹{s.eligibility.maxFamilyIncome.toLocaleString('en-IN')}</p>
                  )}
                  {s.eligibility?.gender && s.eligibility.gender !== 'All' && (
                    <p className="text-xs text-gray-500">👤 Gender: {s.eligibility.gender}</p>
                  )}
                  {s.eligibility?.minPercentage > 0 && (
                    <p className="text-xs text-gray-500">📊 Min Percentage: {s.eligibility.minPercentage}%</p>
                  )}
                  <p className="text-xs text-gray-500">📅 Deadline: {s.deadline}</p>
                </div>
                <div className="flex gap-2">
                  {s.applicationLink && (
                    <a href={s.applicationLink} target="_blank" rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 bg-purple-600 text-white py-2 rounded-xl text-sm hover:bg-purple-700 transition">
                      <FiExternalLink className="w-4 h-4" /> Apply
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40">← Prev</button>
            <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40">Next →</button>
          </div>
        </>
      )}
    </div>
  );
};

export default ScholarshipPage;