import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, Shield, Building2, Car, KeyRound,
  Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft, Calendar, Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageTransition from '../components/common/PageTransition';

const ROLE_META = {
  user: {
    label: 'Citizen / Patient',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    icon: User
  },
  ambulance: {
    label: '108 Ambulance Dispatch',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: Car
  },
  hospital: {
    label: 'Hospital Admin',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    icon: Building2
  }
};

const ProfilePage = () => {
  const { user, loading: authLoading, changePassword, isHospital } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [authLoading, user, navigate]);

  if (authLoading || !user) {
    return null;
  }

  const roleInfo = ROLE_META[user.role] || ROLE_META.user;
  const RoleIcon = roleInfo.icon;
  const hospitalName = typeof user.hospitalId === 'object' ? user.hospitalId?.name : null;
  const hospitalAddress = typeof user.hospitalId === 'object' ? user.hospitalId?.address : null;

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : 'Pre-seeded Account';

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('New password must be different from your current password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      setSuccess(res?.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition type="slideUp">
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-sky-100 pt-24 pb-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Back navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 bg-white border border-sky-200 px-3.5 py-2 rounded-xl shadow-2xs transition"
            >
              <ArrowLeft size={14} />
              Back
            </button>
            {isHospital() && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 px-4 py-2 rounded-xl shadow-sm transition"
              >
                <Shield size={14} />
                Open Admin Console
              </Link>
            )}
          </div>

          {/* Profile Hero Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-card border border-sky-100 p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 text-white flex items-center justify-center font-display font-extrabold text-2xl shadow-md flex-shrink-0">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display font-extrabold text-2xl text-gray-900 truncate">
                    {user.name}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase border ${roleInfo.badgeClass}`}
                  >
                    <RoleIcon size={12} />
                    {roleInfo.label}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
                  <Mail size={14} className="text-sky-500" />
                  {user.email}
                </p>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Account Details Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white rounded-3xl shadow-card border border-sky-100 p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                  <User size={18} />
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-gray-900">Account Details</h2>
                  <p className="text-xs text-gray-500">Your registered MedBed profile information</p>
                </div>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="bg-sky-50/60 border border-sky-100 rounded-2xl p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Full Name</p>
                  <p className="font-semibold text-gray-900 mt-0.5">{user.name}</p>
                </div>

                <div className="bg-sky-50/60 border border-sky-100 rounded-2xl p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Email Address</p>
                  <p className="font-semibold text-gray-900 mt-0.5 break-all">{user.email}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-sky-50/60 border border-sky-100 rounded-2xl p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Role</p>
                    <p className="font-semibold text-gray-900 mt-0.5">{roleInfo.label}</p>
                  </div>
                  <div className="bg-sky-50/60 border border-sky-100 rounded-2xl p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                      <Calendar size={10} /> Joined
                    </p>
                    <p className="font-semibold text-gray-900 mt-0.5">{formattedDate}</p>
                  </div>
                </div>

                {hospitalName && (
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                      <Building2 size={11} /> Assigned Hospital
                    </p>
                    <p className="font-bold text-gray-900 mt-0.5">{hospitalName}</p>
                    {hospitalAddress && (
                      <p className="text-xs text-gray-500 mt-0.5">{hospitalAddress}</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Change Password Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl shadow-card border border-sky-100 p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                  <KeyRound size={18} />
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-gray-900">Change Password</h2>
                  <p className="text-xs text-gray-500">Update your account sign-in password</p>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
                  <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                  <p className="text-xs font-semibold text-red-600">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-4">
                  <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
                  <p className="text-xs font-semibold text-emerald-700">{success}</p>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      placeholder="Enter current password"
                      className="w-full border border-sky-200 bg-sky-50/60 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label="Toggle current password visibility"
                    >
                      {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="Minimum 6 characters"
                      className="w-full border border-sky-200 bg-sky-50/60 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label="Toggle new password visibility"
                    >
                      {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="Re-enter new password"
                      className="w-full border border-sky-200 bg-sky-50/60 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-sky-300 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-glow text-sm"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock size={15} />
                      Update Password
                    </>
                  )}
                </motion.button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default ProfilePage;
