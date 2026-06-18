import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Puducherry',
];

const RegisterPage = () => {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '', age: '', gender: '', occupation: '', annualIncome: '',
    state: '', district: '', mobile: '', email: '', password: '',
    maritalStatus: '', category: '', educationLevel: '', preferredLanguage: 'en',
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ ...form, age: parseInt(form.age), annualIncome: parseInt(form.annualIncome) });
      toast.success('🎉 Registration successful! Welcome to GramSaathi');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🌾</div>
          <h1 className="text-2xl font-bold text-gray-800">Join GramSaathi</h1>
          <p className="text-gray-500 text-sm">Register once to access all government schemes</p>
        </div>

        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex-1 h-2 rounded-full transition-all ${step >= s ? 'bg-green-600' : 'bg-gray-200'}`} />
          ))}
        </div>
        <p className="text-center text-xs text-gray-400 mb-6">Step {step} of 3</p>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>{t('name')} *</label>
                <input value={form.name} onChange={(e) => update('name', e.target.value)} className={inputClass} placeholder="Enter full name" required />
              </div>
              <div>
                <label className={labelClass}>{t('age')} *</label>
                <input type="number" value={form.age} onChange={(e) => update('age', e.target.value)} className={inputClass} placeholder="Age" min="1" max="120" required />
              </div>
              <div>
                <label className={labelClass}>{t('gender')} *</label>
                <select value={form.gender} onChange={(e) => update('gender', e.target.value)} className={inputClass} required>
                  <option value="">Select Gender</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('occupation')} *</label>
                <select value={form.occupation} onChange={(e) => update('occupation', e.target.value)} className={inputClass} required>
                  <option value="">Select Occupation</option>
                  <option>Farmer</option><option>Student</option><option>Self-Employed</option>
                  <option>Salaried</option><option>Unemployed</option><option>Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('income')} (₹/year) *</label>
                <input type="number" value={form.annualIncome} onChange={(e) => update('annualIncome', e.target.value)} className={inputClass} placeholder="Annual income in rupees" min="0" required />
              </div>
              <div>
                <label className={labelClass}>Marital Status</label>
                <select value={form.maritalStatus} onChange={(e) => update('maritalStatus', e.target.value)} className={inputClass}>
                  <option value="">Select</option>
                  <option>Single</option><option>Married</option><option>Widowed</option><option>Divorced</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('category')}</label>
                <select value={form.category} onChange={(e) => update('category', e.target.value)} className={inputClass}>
                  <option value="">Select Category</option>
                  <option>General</option><option>OBC</option><option>SC</option><option>ST</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Education Level</label>
                <select value={form.educationLevel} onChange={(e) => update('educationLevel', e.target.value)} className={inputClass}>
                  <option value="">Select Education</option>
                  <option>Illiterate</option><option>Primary</option><option>Secondary</option>
                  <option>Higher Secondary</option><option>Graduate</option><option>Post Graduate</option>
                </select>
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="button" onClick={() => setStep(2)}
                  disabled={!form.name || !form.age || !form.gender || !form.occupation || !form.annualIncome}
                  className="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50">
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Location */}
          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{t('state')} *</label>
                <select value={form.state} onChange={(e) => update('state', e.target.value)} className={inputClass} required>
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('district')} *</label>
                <input value={form.district} onChange={(e) => update('district', e.target.value)} className={inputClass} placeholder="Enter district" required />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Preferred Language</label>
                <select value={form.preferredLanguage} onChange={(e) => update('preferredLanguage', e.target.value)} className={inputClass}>
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>
              <div className="md:col-span-2 flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="border border-gray-300 text-gray-600 px-8 py-3 rounded-xl hover:bg-gray-50 transition">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(3)}
                  disabled={!form.state || !form.district}
                  className="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50">
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Account */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>{t('mobile')} *</label>
                <input type="tel" value={form.mobile} onChange={(e) => update('mobile', e.target.value)} className={inputClass} placeholder="10-digit mobile number" maxLength={10} required />
              </div>
              <div>
                <label className={labelClass}>{t('email')} *</label>
                <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className={inputClass} placeholder="Enter email address" required />
              </div>
              <div>
                <label className={labelClass}>{t('password')} *</label>
                <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} className={inputClass} placeholder="Minimum 6 characters" minLength={6} required />
              </div>
              <p className="text-xs text-gray-400">
                📧 A welcome email will be sent to your registered email address.
              </p>
              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(2)} className="border border-gray-300 text-gray-600 px-8 py-3 rounded-xl hover:bg-gray-50 transition">
                  ← Back
                </button>
                <button type="submit" disabled={loading}
                  className="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-60">
                  {loading ? 'Registering...' : '🎉 Register'}
                </button>
              </div>
            </div>
          )}
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-green-600 font-semibold hover:underline">{t('login')}</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;