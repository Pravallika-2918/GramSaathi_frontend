import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import API from '../api/axios';
import SchemeCard from '../components/common/SchemeCard';
import SearchBar from '../components/common/SearchBar';
import Loader from '../components/common/Loader';
import { FiFilter, FiChevronDown } from 'react-icons/fi';

const CATEGORIES = ['Agriculture','Education','Healthcare','Housing','Employment','Women & Child','Social Welfare','Financial','Rural Development','Other'];
const SORT_OPTIONS = [
  { value: 'createdAt_desc', label: 'Newest First' },
  { value: 'createdAt_asc', label: 'Oldest First' },
  { value: 'schemeName_asc', label: 'Name A-Z' },
  { value: 'viewCount_desc', label: 'Most Viewed' },
];

const SchemesPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const fetchSchemes = useCallback(async () => {
    setLoading(true);
    try {
      const [sortBy, sortOrder] = (filters.sort || 'createdAt_desc').split('_');
      const params = new URLSearchParams({
        page, limit: 12,
        ...(filters.search && { search: filters.search }),
        ...(filters.category && { category: filters.category }),
        sortBy: sortBy || 'createdAt',
        sortOrder: sortOrder || 'desc',
      });
      const { data } = await API.get(`/schemes?${params}`);
      if (data.success) {
        setSchemes(data.schemes);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      }
    } catch { } finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { fetchSchemes(); }, [fetchSchemes]);

  const handleSearch = (query) => {
    setFilters(f => ({ ...f, search: query }));
    setPage(1);
    if (query) {
      API.post('/users/recent-search', { query }).catch(() => {});
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">{t('schemes')}</h1>
        <p className="text-gray-500 text-sm">{total} government schemes available</p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <SearchBar onSearch={handleSearch} value={filters.search} placeholder="Search schemes by name, category, ministry..." />
        <div className="flex flex-wrap gap-3 mt-4 items-center">
          <button onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-sm hover:bg-gray-50 transition">
            <FiFilter className="w-4 h-4" /> {t('filter')} <FiChevronDown className="w-3 h-3" />
          </button>

          {/* Category chips */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setFilters(f => ({ ...f, category: '' })); setPage(1); }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${!filters.category ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => { setFilters(f => ({ ...f, category: cat })); setPage(1); }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${filters.category === cat ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={filters.sort || 'createdAt_desc'}
            onChange={(e) => { setFilters(f => ({ ...f, sort: e.target.value })); setPage(1); }}
            className="ml-auto px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader size="lg" text="Loading schemes..." /></div>
      ) : schemes.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-gray-500">{t('noResults')}</p>
          <button onClick={() => { setFilters({ search: '', category: '', sort: 'createdAt_desc' }); setPage(1); }}
            className="mt-4 text-green-600 text-sm hover:underline">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {schemes.map((scheme) => <SchemeCard key={scheme._id} scheme={scheme} />)}
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40 hover:bg-gray-50 transition">← Prev</button>
            <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40 hover:bg-gray-50 transition">Next →</button>
          </div>
        </>
      )}
    </div>
  );
};

export default SchemesPage;