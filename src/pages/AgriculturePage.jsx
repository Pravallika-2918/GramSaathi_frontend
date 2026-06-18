import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import SearchBar from '../components/common/SearchBar';
import toast from 'react-hot-toast';
import { FiUpload, FiExternalLink } from 'react-icons/fi';

const AgriculturePage = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [tab, setTab] = useState('schemes');
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [diseaseResult, setDiseaseResult] = useState(null);
  const [fertilizerResult, setFertilizerResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [filters, setFilters] = useState({ search: '', type: '' });
  const [fertForm, setFertForm] = useState({ cropType: '', soilCondition: '', disease: '' });
  const TYPES = ['Subsidy','Insurance','Loan','Training','Equipment','Seed','Fertilizer','Other'];

  useEffect(() => {
    if (tab === 'schemes') fetchSchemes();
  }, [tab, filters]);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...(filters.search && { search: filters.search }),
        ...(filters.type && { type: filters.type }),
      });
      const { data } = await API.get(`/agriculture/schemes?${params}`);
      if (data.success) setSchemes(data.schemes);
    } catch {} finally { setLoading(false); }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setAnalyzing(true);
    setDiseaseResult(null);
    try {
      const formData = new FormData();
      formData.append('cropImage', file);
      formData.append('language', language);
      const { data } = await API.post('/agriculture/detect-disease', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) setDiseaseResult(data.analysis);
    } catch { toast.error('Disease detection failed. Try again.'); } finally { setAnalyzing(false); }
  };

  const handleFertilizerRec = async (e) => {
    e.preventDefault();
    setAnalyzing(true);
    try {
      const { data } = await API.post('/agriculture/fertilizer-recommendation', { ...fertForm, language });
      if (data.success) setFertilizerResult(data.recommendations);
    } catch { toast.error('Failed to get recommendations'); } finally { setAnalyzing(false); }
  };

  const tabs = [
    { id: 'schemes', label: '🌾 Schemes' },
    { id: 'disease', label: '🔬 Disease Detector' },
    { id: 'fertilizer', label: '🧪 Fertilizer Advisor' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t('agriculture')}</h1>
        <p className="text-gray-500 text-sm">Schemes, disease detection, and fertilizer recommendations</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map((tab_) => (
          <button key={tab_.id} onClick={() => setTab(tab_.id)}
            className={`flex-shrink-0 px-5 py-2 rounded-xl text-sm font-medium transition ${tab === tab_.id ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {tab_.label}
          </button>
        ))}
      </div>

      {/* Schemes Tab */}
      {tab === 'schemes' && (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 space-y-3">
            <SearchBar onSearch={(q) => setFilters(f => ({ ...f, search: q }))} placeholder="Search agriculture schemes..." />
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setFilters(f => ({ ...f, type: '' }))}
                className={`px-3 py-1 rounded-full text-xs font-medium ${!filters.type ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}>All</button>
              {TYPES.map((type) => (
                <button key={type} onClick={() => setFilters(f => ({ ...f, type }))}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${filters.type === type ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{type}</button>
              ))}
            </div>
          </div>
          {loading ? <div className="flex justify-center py-20"><Loader size="lg" /></div> :
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {schemes.map((scheme) => (
                <div key={scheme._id} className="bg-white rounded-2xl shadow-md p-5 border border-gray-100">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">{scheme.type}</span>
                    {scheme.deadline && <span className="text-xs text-gray-400">📅 {scheme.deadline}</span>}
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg mb-2">{scheme.name}</h3>
                  <p className="text-gray-500 text-sm mb-3">{scheme.description}</p>
                  {scheme.benefits && (
                    <div className="bg-green-50 rounded-xl p-3 mb-3">
                      <p className="text-xs font-semibold text-green-700 mb-1">Benefits:</p>
                      <p className="text-xs text-green-600">{scheme.benefits}</p>
                    </div>
                  )}
                  {scheme.documentsRequired?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-600 mb-1">Documents Required:</p>
                      <div className="flex flex-wrap gap-1">
                        {scheme.documentsRequired.map((doc, i) => (
                          <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{doc}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {scheme.applicationLink && (
                    <a href={scheme.applicationLink} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 font-medium">
                      <FiExternalLink className="w-4 h-4" /> Apply Now
                    </a>
                  )}
                </div>
              ))}
            </div>
          }
        </>
      )}

      {/* Disease Detector Tab */}
      {tab === 'disease' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-2">🔬 Plant Disease Detector</h2>
            <p className="text-gray-500 text-sm mb-6">Upload a photo of your crop to detect diseases using AI</p>

            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-green-300 rounded-2xl cursor-pointer hover:bg-green-50 transition mb-4">
              {preview ? (
                <img src={preview} alt="Crop" className="h-full w-full object-cover rounded-2xl" />
              ) : (
                <div className="text-center">
                  <FiUpload className="w-8 h-8 text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Click to upload crop photo</p>
                  <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 5MB</p>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            {analyzing && <div className="flex justify-center py-4"><Loader text="Analyzing disease..." /></div>}

            {diseaseResult && (
              <div className="space-y-4">
                <div className={`p-4 rounded-2xl ${diseaseResult.isHealthy ? 'bg-green-50' : 'bg-red-50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`font-bold text-lg ${diseaseResult.isHealthy ? 'text-green-700' : 'text-red-700'}`}>
                      {diseaseResult.isHealthy ? '✅ Plant is Healthy!' : `🦠 ${diseaseResult.diseaseName}`}
                    </h3>
                    <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                      diseaseResult.severity === 'Low' ? 'bg-yellow-100 text-yellow-700' :
                      diseaseResult.severity === 'High' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>{diseaseResult.severity}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Confidence: {diseaseResult.confidence}%</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: `${diseaseResult.confidence}%` }} />
                  </div>
                </div>

                {diseaseResult.causes?.length > 0 && (
                  <div className="bg-orange-50 rounded-2xl p-4">
                    <h4 className="font-semibold text-orange-700 mb-2">Causes:</h4>
                    {diseaseResult.causes.map((c, i) => <p key={i} className="text-sm text-orange-600">• {c}</p>)}
                  </div>
                )}

                {diseaseResult.prevention?.length > 0 && (
                  <div className="bg-blue-50 rounded-2xl p-4">
                    <h4 className="font-semibold text-blue-700 mb-2">Prevention:</h4>
                    {diseaseResult.prevention.map((p, i) => <p key={i} className="text-sm text-blue-600">• {p}</p>)}
                  </div>
                )}

                {diseaseResult.suggestedAction && (
                  <div className="bg-green-50 rounded-2xl p-4">
                    <h4 className="font-semibold text-green-700 mb-2">Suggested Action:</h4>
                    <p className="text-sm text-green-600">{diseaseResult.suggestedAction}</p>
                  </div>
                )}

                <button onClick={() => setTab('fertilizer')}
                  className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition">
                  Get Fertilizer Recommendations →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fertilizer Tab */}
      {tab === 'fertilizer' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-2">🧪 Fertilizer Recommendation</h2>
            <p className="text-gray-500 text-sm mb-6">Get AI-powered fertilizer and pesticide recommendations</p>

            <form onSubmit={handleFertilizerRec} className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Crop Type *</label>
                <input value={fertForm.cropType} onChange={(e) => setFertForm(f => ({ ...f, cropType: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  placeholder="e.g., Rice, Wheat, Cotton, Tomato" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Soil Condition</label>
                <select value={fertForm.soilCondition} onChange={(e) => setFertForm(f => ({ ...f, soilCondition: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm">
                  <option value="">Select soil condition</option>
                  <option>Sandy</option><option>Clay</option><option>Loamy</option>
                  <option>Black Cotton</option><option>Red Soil</option><option>Alluvial</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Disease Detected (if any)</label>
                <input value={fertForm.disease} onChange={(e) => setFertForm(f => ({ ...f, disease: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  placeholder="e.g., Leaf blight, Root rot (leave empty if none)" />
              </div>
              <button type="submit" disabled={!fertForm.cropType || analyzing}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-60">
                {analyzing ? 'Getting Recommendations...' : 'Get Recommendations 🌱'}
              </button>
            </form>

            {fertilizerResult && (
              <div className="space-y-4">
                {fertilizerResult.fertilizers?.length > 0 && (
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3">🌿 Fertilizers</h3>
                    <div className="space-y-3">
                      {fertilizerResult.fertilizers.map((f, i) => (
                        <div key={i} className="bg-green-50 rounded-xl p-4">
                          <p className="font-semibold text-green-800">{f.name}</p>
                          <p className="text-sm text-green-600 mt-1">Usage: {f.usage}</p>
                          {f.quantity && <p className="text-sm text-green-600">Quantity: {f.quantity}</p>}
                          {f.frequency && <p className="text-sm text-green-600">Frequency: {f.frequency}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {fertilizerResult.pesticides?.length > 0 && (
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3">🛡️ Pesticides</h3>
                    <div className="space-y-3">
                      {fertilizerResult.pesticides.map((p, i) => (
                        <div key={i} className="bg-orange-50 rounded-xl p-4">
                          <p className="font-semibold text-orange-800">{p.name}</p>
                          <p className="text-sm text-orange-600 mt-1">Usage: {p.usage}</p>
                          {p.safetyTips && <p className="text-sm text-orange-500 mt-1">⚠️ {p.safetyTips}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {fertilizerResult.organicAlternatives?.length > 0 && (
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3">🌱 Organic Alternatives</h3>
                    <div className="space-y-3">
                      {fertilizerResult.organicAlternatives.map((o, i) => (
                        <div key={i} className="bg-teal-50 rounded-xl p-4">
                          <p className="font-semibold text-teal-800">{o.name}</p>
                          <p className="text-sm text-teal-600 mt-1">{o.usage}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgriculturePage;