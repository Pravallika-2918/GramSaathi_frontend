import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';
import API from '../../api/axios';

const COLORS = ['#16a34a', '#2563eb', '#dc2626', '#d97706', '#7c3aed', '#0891b2', '#be185d', '#65a30d'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) { navigate('/admin/login'); return; }

    API.get('/admin/analytics')
      .then((response) => {
        if (response.data.success) setAnalytics(response.data.analytics);
      })
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/admin/login');
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen"><Loader size="lg" /></div>;

  const overview = analytics?.overview || {};
  const cards = [
    { label: 'Total Users', value: overview.totalUsers, color: 'bg-blue-500', icon: '👥' },
    { label: 'Active Users', value: overview.activeUsers, color: 'bg-green-500', icon: '✅' },
    { label: 'Schemes', value: overview.totalSchemes, color: 'bg-purple-500', icon: '📋' },
    { label: 'Scholarships', value: overview.totalScholarships, color: 'bg-yellow-500', icon: '📚' },
    { label: 'Agri Schemes', value: overview.totalAgriSchemes, color: 'bg-teal-500', icon: '🌾' },
    { label: 'Chat Sessions', value: overview.totalChatSessions, color: 'bg-red-500', icon: '💬' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌾</span>
          <h1 className="text-xl font-bold">GramSaathi Admin</h1>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/schemes" className="px-4 py-2 bg-gray-700 rounded-lg text-sm hover:bg-gray-600">Schemes</Link>
          <Link to="/admin/users" className="px-4 py-2 bg-gray-700 rounded-lg text-sm hover:bg-gray-600">Users</Link>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-600 rounded-lg text-sm hover:bg-red-700">Logout</button>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {cards.map((card, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-4 text-center">
              <div className="text-3xl mb-1">{card.icon}</div>
              <div className="text-2xl font-bold text-gray-800">{card.value || 0}</div>
              <div className="text-xs text-gray-500">{card.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Registrations */}
          {analytics?.monthlyRegistrations?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-4">Monthly Registrations</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={analytics.monthlyRegistrations}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id.month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Schemes by Category */}
          {analytics?.schemesByCategory?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-4">Schemes by Category</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={analytics.schemesByCategory} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label={({ _id, count }) => `${_id}: ${count}`}>
                    {analytics.schemesByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Users by Occupation */}
        {analytics?.usersByOccupation?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h3 className="font-bold text-gray-800 mb-4">Users by Occupation</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics.usersByOccupation} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="_id" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Users */}
        {analytics?.recentUsers?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">Recent Users</h3>
              <Link to="/admin/users" className="text-sm text-green-600 hover:underline">View All →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b">
                  <th className="pb-2">Name</th><th className="pb-2">Email</th>
                  <th className="pb-2">State</th><th className="pb-2">Occupation</th><th className="pb-2">Joined</th>
                </tr></thead>
                <tbody>
                  {analytics.recentUsers.map((u) => (
                    <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-2 font-medium">{u.name}</td>
                      <td className="py-2 text-gray-500">{u.email}</td>
                      <td className="py-2">{u.state}</td>
                      <td className="py-2"><span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">{u.occupation}</span></td>
                      <td className="py-2 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;