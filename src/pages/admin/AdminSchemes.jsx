import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import API from '../../api/axios';

const AdminSchemes = () => {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingScheme, setEditingScheme] = useState(null);
  const [form, setForm] = useState({ schemeName: '', category: 'Other', description: '', benefits: '', applicationLink: '', ministry: '' });
  const navigate = useNavigate();
  const adminToken = localStorage.getItem('adminToken');

  useEffect(() => {
    if (!adminToken) { navigate('/admin/login'); return; }
    fetchSchemes();
  }, [page, search]);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/schemes', { params: { page, limit: 15, ...(search && { search }) } });
      if (data.success) {
        setSchemes(data.schemes);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      }
    } catch {} finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${adminToken}` } };
      const response = editingScheme
        ? await API.put(`/schemes/${editingScheme._id}`, form, config)
        : await API.post('/schemes', form, config);
      const data = response.data;
      if (data.success) {
        toast.success(editingScheme ? 'Scheme updated!' : 'Scheme created!');
        setShowForm(false);
        setEditingScheme(null);
        setForm({ schemeName: '', category: 'Other', description: '', benefits: '', applicationLink: '', ministry: '' });
        fetchSchemes();
      }
    } catch { toast.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this scheme?')) return;
    try {
      const { data } = await API.delete(`/schemes/${id}`, { headers: { Authorization: `Bearer ${adminToken}` } });
      if (data.success) { toast.success('Scheme deactivated'); fetchSchemes(); }
    } catch { toast.error('Delete failed'); }
  };

  const startEdit = (scheme) => {
    setEditingScheme(scheme);
    setForm({ schemeName: scheme.schemeName, category: scheme.category, description: scheme.description, benefits: scheme.benefits, applicationLink: scheme.applicationLink, ministry: scheme.ministry });
    setShowForm(true);
  };

  const CATEGORIES = ['Agriculture','Education','Healthcare','Housing','Employment','Women & Child','Social Welfare','Financial','Rural Development','Other'];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3"><span className="text-2xl">🌾</span><h1 className="text-xl font-bold">Manage Schemes</h1></div>
        <div className="flex gap-3">
          <Link to="/admin/dashboard" className="px-4 py-2 bg-gray-700 rounded-lg text-sm">← Dashboard</Link>
          <button onClick={() => { setShowForm(!showForm); setEditingScheme(null); }}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-lg text-sm hover:bg-green-700">
            <FiPlus /> Add Scheme
          </button>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="font-bold text-gray-800 mb-4">{editingScheme ? 'Edit Scheme' : 'Add New Scheme'}</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Scheme Name *</label>
                <input value={form.schemeName} onChange={(e) => setForm(f => ({ ...f, schemeName: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ministry</label>
                <input value={form.ministry} onChange={(e) => setForm(f => ({ ...f, ministry: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Benefits</label>
                <textarea value={form.benefits} onChange={(e) => setForm(f => ({ ...f, benefits: e.target.value }))} rows={2}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Application Link</label>
                <input type="url" value={form.applicationLink} onChange={(e) => setForm(f => ({ ...f, applicationLink: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm" />
              </div>
              <div className="md:col-span-2 flex gap-3">
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-green-700 transition">
                  {editingScheme ? 'Update Scheme' : 'Create Scheme'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditingScheme(null); }}
                  className="border border-gray-300 text-gray-600 px-6 py-2 rounded-xl text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-600">{total} schemes</p>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none bg-white"
              placeholder="Search schemes..." />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {loading ? <div className="flex justify-center py-10"><Loader /></div> :
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr className="text-left text-gray-600">
                    <th className="px-4 py-3">Scheme Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Ministry</th>
                    <th className="px-4 py-3">Views</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schemes.map((scheme) => (
                    <tr key={scheme._id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium max-w-xs truncate">{scheme.schemeName}</td>
                      <td className="px-4 py-3">
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">{scheme.category}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 truncate max-w-xs">{scheme.ministry || '—'}</td>
                      <td className="px-4 py-3">{scheme.viewCount || 0}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => startEdit(scheme)} className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"><FiEdit2 className="w-3 h-3" /></button>
                          <button onClick={() => handleDelete(scheme._id)} className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><FiTrash2 className="w-3 h-3" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40">← Prev</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-xl text-sm disabled:opacity-40">Next →</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSchemes;