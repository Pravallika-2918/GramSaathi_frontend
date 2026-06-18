import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import { FiExternalLink, FiDownload, FiBookmark, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const SchemeDetailPage = () => {
  const { id } = useParams();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checklist, setChecklist] = useState(null);

  useEffect(() => {
    API.get(`/schemes/${id}`).then(({ data }) => {
      if (data.success) setScheme(data.scheme);
    }).catch(() => {}).finally(() => setLoading(false));

    API.get(`/documents/checklist/${id}`).then(({ data }) => {
      if (data.success) setChecklist(data);
    }).catch(() => {});
  }, [id]);

  const handleDownloadPDF = async () => {
    try {
      const response = await API.get(`/documents/checklist/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `checklist-${scheme.schemeName}.pdf`;
      a.click();
      toast.success('Checklist downloaded!');
    } catch { toast.error('Download failed'); }
  };

  const handleSave = async () => {
    try {
      const { data } = await API.post(`/users/save-scheme/${id}`);
      toast.success(data.message);
    } catch { toast.error('Please login to save'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader size="lg" /></div>;
  if (!scheme) return <div className="text-center py-20 text-gray-500">Scheme not found</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Link to="/schemes" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <FiArrowLeft /> Back to Schemes
      </Link>

      <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 p-8 text-white">
          <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm font-medium">{scheme.category}</span>
          <h1 className="text-2xl font-bold mt-3 mb-2">{scheme.schemeName}</h1>
          {scheme.ministry && <p className="text-green-100 text-sm">🏛️ {scheme.ministry}</p>}
          <div className="flex gap-3 mt-4">
            <button onClick={handleSave} className="flex items-center gap-2 bg-white bg-opacity-20 px-4 py-2 rounded-xl text-sm hover:bg-opacity-30 transition">
              <FiBookmark /> Save
            </button>
            <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-white bg-opacity-20 px-4 py-2 rounded-xl text-sm hover:bg-opacity-30 transition">
              <FiDownload /> Download Checklist
            </button>
            {scheme.applicationLink && (
              <a href={scheme.applicationLink} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white text-green-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-50 transition ml-auto">
                <FiExternalLink /> Apply Now
              </a>
            )}
          </div>
        </div>

        <div className="p-8 grid gap-6">
          {scheme.description && (
            <div>
              <h2 className="font-bold text-gray-800 text-lg mb-2">About this Scheme</h2>
              <p className="text-gray-600">{scheme.description}</p>
            </div>
          )}

          {scheme.benefits && (
            <div className="bg-green-50 rounded-2xl p-5">
              <h2 className="font-bold text-green-800 text-lg mb-2">✅ Benefits</h2>
              <p className="text-green-700">{scheme.benefits}</p>
            </div>
          )}

          {/* Eligibility */}
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-3">📋 Eligibility Criteria</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {scheme.eligibility?.minAge > 0 && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Min Age</p>
                  <p className="font-semibold text-gray-800">{scheme.eligibility.minAge} years</p>
                </div>
              )}
              {scheme.eligibility?.maxAge < 150 && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Max Age</p>
                  <p className="font-semibold text-gray-800">{scheme.eligibility.maxAge} years</p>
                </div>
              )}
              {scheme.eligibility?.gender && scheme.eligibility.gender !== 'All' && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Gender</p>
                  <p className="font-semibold text-gray-800">{scheme.eligibility.gender}</p>
                </div>
              )}
              {scheme.eligibility?.maxIncome < 99999999 && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Max Income</p>
                  <p className="font-semibold text-gray-800">₹{scheme.eligibility.maxIncome.toLocaleString('en-IN')}</p>
                </div>
              )}
              {scheme.eligibility?.occupation?.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Occupation</p>
                  <p className="font-semibold text-gray-800">{scheme.eligibility.occupation.join(', ')}</p>
                </div>
              )}
              {scheme.eligibility?.category?.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="font-semibold text-gray-800">{scheme.eligibility.category.join(', ')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Documents */}
          {checklist && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-gray-800 text-lg">📄 Required Documents</h2>
                <span className="text-sm text-green-600 font-medium">{checklist.completionPercentage}% Complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div className="bg-green-600 h-2 rounded-full transition-all" style={{ width: `${checklist.completionPercentage}%` }} />
              </div>
              <div className="space-y-2">
                {checklist.checklist.map((doc, i) => (
                  <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${doc.uploaded ? 'bg-green-50' : 'bg-gray-50'}`}>
                    <FiCheckCircle className={`w-5 h-5 flex-shrink-0 ${doc.uploaded ? 'text-green-600' : 'text-gray-300'}`} />
                    <span className={`text-sm ${doc.uploaded ? 'text-green-700 font-medium' : 'text-gray-600'}`}>{doc.name}</span>
                    {doc.uploaded && <span className="ml-auto text-xs text-green-600 font-medium">✓ Uploaded</span>}
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={handleDownloadPDF}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-green-700 transition">
                  <FiDownload /> Download PDF Checklist
                </button>
                <Link to="/documents" className="flex items-center gap-2 border border-green-600 text-green-600 px-4 py-2 rounded-xl text-sm hover:bg-green-50 transition">
                  Upload Documents →
                </Link>
              </div>
            </div>
          )}

          {scheme.applicationDeadline && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
              <p className="text-yellow-800 font-semibold">⏰ Application Deadline: {scheme.applicationDeadline}</p>
            </div>
          )}

          {scheme.applicationProcess && (
            <div>
              <h2 className="font-bold text-gray-800 text-lg mb-2">📝 How to Apply</h2>
              <p className="text-gray-600">{scheme.applicationProcess}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SchemeDetailPage;