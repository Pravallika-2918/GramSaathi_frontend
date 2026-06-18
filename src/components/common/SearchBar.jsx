import React, { useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';

const SearchBar = ({ onSearch, placeholder, value = '' }) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState(value);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center w-full">
      <FiSearch className="absolute left-3 text-gray-400 w-5 h-5" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder || t('search')}
        className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white shadow-sm"
      />
      {query && (
        <button type="button" onClick={handleClear} className="absolute right-12 text-gray-400 hover:text-gray-600">
          <FiX className="w-4 h-4" />
        </button>
      )}
      <button type="submit" className="absolute right-3 bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700 transition">
        {t('search')}
      </button>
    </form>
  );
};

export default SearchBar;