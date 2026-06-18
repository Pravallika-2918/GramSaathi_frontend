import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiEdit2, FiSave, FiX, FiUser } from 'react-icons/fi';

const INDIAN_STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Puducherry'];

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ ...user });
  const [tab, setTab] = useState('profile');
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put('/users/profile', form);
      if (data.success) {
        updateUser(data.user);
        setEditing(false);
        toast.success('Profile updated!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    setLoading(true);
    try {
      await API.put('/auth/update-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password updated!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    } finally { setLoading(false); }
  };

  const inputClass = "w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm disabled:bg-gray-50 disabled:text-gray-500";

  const fields = [
    { key: 'name', label: t('name'), type: 'text' },
    { key: 'age', label: t('age'), type: 'number' },
    { key: 'mobile', label: t('mobile'), type: 'tel' },
    { key: 'district', label: t('district'), type: 'text' },
    { key: 'annualIncome', label: `${t('income')} (₹)`, type: 'number' },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-3xl p-6 mb-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            {user?.profilePhoto ? (
              <img src={user.profilePhoto} alt="Profile" className="w-20 h-20 rounded-full object-cover" />
            ) : (
              <span className="text-4xl font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user?.name}</h1>
            <p className="text-green-100">{user?.email}</p>
            <p className="text-green-100 text-sm">{user?.occupation} • {user?.district}, {user?.state}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {['profile', 'password', 'savedSchemes'].map((t_) => (
          <button key={t_} onClick={() => setTab(t_)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition capitalize ${tab === t_ ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            {t_ === 'savedSchemes' ? 'Saved Schemes' : t_.charAt(0).toUpperCase() + t_.slice(1)}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="bg-white rounded-3xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-800">Personal Information</h2>
            <button onClick={() => setEditing(!editing)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${editing ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
              {editing ? <><FiX /> Cancel</> : <><FiEdit2 /> {t('edit')}</>}
            </button>
          </div>

          <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                <input type={field.type} value={form[field.key] || ''} disabled={!editing}
                  onChange={(e) => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                  className={inputClass} />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('gender')}</label>
              <select value={form.gender || ''} disabled={!editing} onChange={(e) => setForm(f => ({ ...f, gender: e.target.value }))} className={inputClass}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('occupation')}</label>
              <select value={form.occupation || ''} disabled={!editing} onChange={(e) => setForm(f => ({ ...f, occupation: e.target.value }))} className={inputClass}>
                <option>Farmer</option><option>Student</option><option>Self-Employed</option>
                <option>Salaried</option><option>Unemployed</option><option>Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('state')}</label>
              <select value={form.state || ''} disabled={!editing} onChange={(e) => setForm(f => ({ ...f, state: e.target.value }))} className={inputClass}>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('category')}</label>
              <select value={form.category || ''} disabled={!editing} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))} className={inputClass}>
                <option value="">Select</option><option>General</option><option>OBC</option><option>SC</option><option>ST</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Language</label>
              <select value={form.preferredLanguage || 'en'} disabled={!editing} onChange={(e) => setForm(f => ({ ...f, preferredLanguage: e.target.value }))} className={inputClass}>
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="te">తెలుగు</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>

            {editing && (
              <div className="md:col-span-2">
                <button type="submit" disabled={loading}
                  className="flex items-center gap-2 bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-60">
                  <FiSave /> {loading ? 'Saving...' : t('update')}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Password Tab */}
      {tab === 'password' && (
        <div className="bg-white rounded-3xl shadow-lg p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-6">Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            {[
              { key: 'currentPassword', label: 'Current Password' },
              { key: 'newPassword', label: 'New Password' },
              { key: 'confirmPassword', label: 'Confirm New Password' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                <input type="password" value={passwordForm[field.key]}
                  onChange={(e) => setPasswordForm(f => ({ ...f, [field.key]: e.target.value }))}
                  className={inputClass} minLength={6} required />
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-60">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}

      {/* Saved Schemes Tab */}
      {tab === 'savedSchemes' && (
        <div className="bg-white rounded-3xl shadow-lg p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Saved Schemes ({user?.savedSchemes?.length || 0})</h2>
          {!user?.savedSchemes?.length ? (
            <div className="text-center py-10">
              <div className="text-4xl mb-2">🔖</div>
              <p className="text-gray-500 text-sm">No saved schemes yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {user.savedSchemes.map((scheme) => (
                <div key={scheme._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{scheme.category}</span>
                  <span className="text-sm font-medium text-gray-800 flex-1">{scheme.schemeName}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;