import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';
import { FiUpload, FiTrash2, FiFileText, FiDownload } from 'react-icons/fi';

const DOC_TYPES = [
  'Aadhaar Card','Income Certificate','Caste Certificate','Residence Certificate',
  'Passport Photo','Bank Passbook','Educational Certificate','Land Ownership Proof',
  'Ration Card','Voter ID','PAN Card','Other',
];

const DocumentsPage = () => {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => { fetchDocuments(); }, []);

  const fetchDocuments = async () => {
    try {
      const { data } = await API.get('/documents');
      if (data.success) setDocuments(data.documents);
    } catch {} finally { setLoading(false); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile || !selectedType) { toast.error('Select file and type'); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', selectedFile);
      formData.append('documentType', selectedType);
      const { data } = await API.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        toast.success('Document uploaded!');
        setSelectedFile(null);
        setSelectedType('');
        fetchDocuments();
      }
    } catch { toast.error('Upload failed'); } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await API.delete(`/documents/${id}`);
      toast.success('Document deleted');
      fetchDocuments();
    } catch { toast.error('Delete failed'); }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t('documents')}</h1>
        <p className="text-gray-500 text-sm">{documents.length} documents uploaded</p>
      </div>

      {/* Upload Form */}
      <div className="bg-white rounded-3xl shadow-lg p-6 mb-8">
        <h2 className="font-bold text-gray-800 text-lg mb-4">📤 {t('upload')} New Document</h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document Type *</label>
            <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm" required>
              <option value="">Select document type</option>
              {DOC_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">File *</label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-green-300 rounded-2xl cursor-pointer hover:bg-green-50 transition">
              {selectedFile ? (
                <div className="text-center">
                  <FiFileText className="w-8 h-8 text-green-600 mx-auto mb-1" />
                  <p className="text-sm text-green-700 font-medium">{selectedFile.name}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(selectedFile.size)}</p>
                </div>
              ) : (
                <div className="text-center">
                  <FiUpload className="w-8 h-8 text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Click to select file</p>
                  <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF up to 5MB</p>
                </div>
              )}
              <input type="file" accept=".jpg,.jpeg,.png,.pdf,.webp" onChange={(e) => setSelectedFile(e.target.files[0])} className="hidden" />
            </label>
          </div>
          <button type="submit" disabled={uploading || !selectedFile || !selectedType}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-60">
            {uploading ? 'Uploading...' : '📤 Upload Document'}
          </button>
        </form>
      </div>

      {/* Documents List */}
      {loading ? <div className="flex justify-center py-10"><Loader /></div> :
        documents.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
            <div className="text-5xl mb-3">📁</div>
            <p className="text-gray-500">No documents uploaded yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="font-bold text-gray-800 text-lg">Uploaded Documents</h2>
            {documents.map((doc) => (
              <div key={doc._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  {doc.mimeType === 'application/pdf' ? (
                    <span className="text-xl">📄</span>
                  ) : (
                    <img src={doc.fileUrl} alt={doc.documentType} className="w-12 h-12 rounded-xl object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm">{doc.documentType}</p>
                  <p className="text-xs text-gray-400 truncate">{doc.fileName}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(doc.fileSize)} • {new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                    className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition" title="View">
                    <FiDownload className="w-4 h-4" />
                  </a>
                  <button onClick={() => handleDelete(doc._id)}
                    className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition">
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
};

export default DocumentsPage;