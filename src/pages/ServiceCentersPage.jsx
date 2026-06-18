import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import SearchBar from '../components/common/SearchBar';
import toast from 'react-hot-toast';
import { FiMapPin, FiPhone, FiClock, FiNavigation } from 'react-icons/fi';

const CENTER_TYPES = ['MeeSeva','Government Office','Hospital','Bank','Agriculture Office','Scholarship Help Center','Other'];

const ServiceCentersPage = () => {
  const { t } = useTranslation();
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [filters, setFilters] = useState({ search: '', type: '', state: '' });
  const [userLocation, setUserLocation] = useState(null);
  const [tab, setTab] = useState('list');

  useEffect(() => { fetchCenters(); }, [filters]);

  const fetchCenters = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...(filters.search && { search: filters.search }),
        ...(filters.type && { type: filters.type }),
        ...(filters.state && { state: filters.state }),
      });
      const { data } = await API.get(`/service-centers?${params}`);
      if (data.success) setCenters(data.centers);
    } catch {} finally { setLoading(false); }
  };

  const getNearby = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return; }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      setUserLocation({ latitude, longitude });
      try {
        const { data } = await API.get(`/service-centers/nearby?latitude=${latitude}&longitude=${longitude}`);
        if (data.success) {
          setCenters(data.centers);
          toast.success(`Found ${data.count} centers nearby!`);
        }
      } catch { toast.error('Failed to find nearby centers'); }
      finally { setLocationLoading(false); }
    }, () => { toast.error('Location access denied'); setLocationLoading(false); });
  };

  const openDirections = (center) => {
    const [lng, lat] = center.location.coordinates;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  const typeColors = {
    'MeeSeva': 'bg-blue-100 text-blue-700',
    'Government Office': 'bg-purple-100 text-purple-700',
    'Hospital': 'bg-red-100 text-red-700',
    'Bank': 'bg-green-100 text-green-700',
    'Agriculture Office': 'bg-yellow-100 text-yellow-700',
    'Scholarship Help Center': 'bg-indigo-100 text-indigo-700',
    'Other': 'bg-gray-100 text-gray-700',
  };

  const typeIcons = { 'MeeSeva': '🏛️', 'Government Office': '🏢', 'Hospital': '🏥', 'Bank': '🏦', 'Agriculture Office': '🌾', 'Scholarship Help Center': '📚', 'Other': '📍' };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{t('serviceCenters')}</h1>
          <p className="text-gray-500 text-sm">{centers.length} centers found</p>
        </div>
        <button onClick={getNearby} disabled={locationLoading}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-700 transition disabled:opacity-60">
          {locationLoading ? <Loader size="sm" /> : <FiMapPin className="w-4 h-4" />}
          {t('getLocation')}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 space-y-3">
        <SearchBar onSearch={(q) => setFilters(f => ({ ...f, search: q }))} placeholder="Search by name, district..." />
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilters(f => ({ ...f, type: '' }))}
            className={`px-3 py-1 rounded-full text-xs font-medium ${!filters.type ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}>All Types</button>
          {CENTER_TYPES.map((type) => (
            <button key={type} onClick={() => setFilters(f => ({ ...f, type }))}
              className={`px-3 py-1 rounded-full text-xs font-medium ${filters.type === type ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {typeIcons[type]} {type}
            </button>
          ))}
        </div>
      </div>

      {/* Map placeholder */}
      {userLocation && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="bg-green-50 p-4 flex items-center gap-3">
            <FiMapPin className="text-green-600 w-5 h-5" />
            <div>
              <p className="text-sm font-medium text-gray-800">Your Location Detected</p>
              <p className="text-xs text-gray-500">{userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}</p>
            </div>
            <a href={`https://www.google.com/maps/@${userLocation.latitude},${userLocation.longitude},14z`}
              target="_blank" rel="noopener noreferrer"
              className="ml-auto text-sm text-green-600 hover:underline font-medium">
              Open in Maps →
            </a>
          </div>
        </div>
      )}

      {loading ? <div className="flex justify-center py-20"><Loader size="lg" /></div> :
        centers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
            <div className="text-5xl mb-3">📍</div>
            <p className="text-gray-500 mb-4">{t('noResults')}</p>
            <button onClick={getNearby} className="text-green-600 text-sm hover:underline">
              Try finding nearby centers using your location
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {centers.map((center, i) => (
              <div key={center._id || i} className="bg-white rounded-2xl shadow-md p-5 border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{typeIcons[center.type] || '📍'}</span>
                    <div>
                      <h3 className="font-bold text-gray-800">{center.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[center.type] || 'bg-gray-100 text-gray-700'}`}>
                        {center.type}
                      </span>
                    </div>
                  </div>
                  {center.rating > 0 && (
                    <div className="flex items-center gap-1 text-yellow-500">
                      <span>⭐</span>
                      <span className="text-sm font-medium text-gray-700">{center.rating}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <FiMapPin className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" />
                    <span>{center.address}</span>
                  </div>
                  {center.contactNumber && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiPhone className="w-4 h-4 text-gray-400" />
                      <a href={`tel:${center.contactNumber}`} className="hover:text-green-600">{center.contactNumber}</a>
                    </div>
                  )}
                  {center.openingHours && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiClock className="w-4 h-4 text-gray-400" />
                      <span>{center.openingHours}</span>
                    </div>
                  )}
                  {center.distanceKm && (
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <FiNavigation className="w-4 h-4" />
                      <span>{center.distanceKm} km away</span>
                    </div>
                  )}
                </div>

                {center.services?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-500 mb-1">Services:</p>
                    <div className="flex flex-wrap gap-1">
                      {center.services.map((s, i) => (
                        <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                <button onClick={() => openDirections(center)}
                  className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded-xl text-sm hover:bg-green-700 transition">
                  <FiNavigation className="w-4 h-4" /> Get Directions
                </button>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
};

export default ServiceCentersPage;