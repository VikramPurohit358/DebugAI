import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { updatePassword } from 'firebase/auth';
import Toast from '../components/layout/Toast';

export default function Settings() {
  const { currentUser } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [toast, setToast] = useState(null);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return setToast({ message: 'Passwords do not match.', type: 'error' });
    }
    if (newPassword.length < 6) {
      return setToast({ message: 'Password must be at least 6 characters.', type: 'error' });
    }

    setIsUpdating(true);
    try {
      await updatePassword(currentUser, newPassword);
      setToast({ message: 'Password updated successfully!', type: 'success' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error(error);
      if (error.code === 'auth/requires-recent-login') {
        setToast({ message: 'Security required: Please log out and log back in to change your password.', type: 'error' });
      } else {
        setToast({ message: error.message || 'Failed to update password.', type: 'error' });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-600">Manage your account credentials.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-terracotta-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-800">Account Details</h3>
          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium text-slate-700">Current Email</label>
            <input
              type="text"
              className="w-full rounded-md border border-terracotta-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
              value={currentUser?.email || ''}
              disabled
            />
            <p className="mt-2 text-xs text-slate-500">Email change is not enabled in this app.</p>
          </div>
        </div>

        <div className="rounded-lg border border-terracotta-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-800">Change Password</h3>
          <form onSubmit={handlePasswordUpdate} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">New Password</label>
              <input
                type="password"
                className="w-full rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Confirm Password</label>
              <input
                type="password"
                className="w-full rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isUpdating}
              className="w-full rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white hover:bg-terracotta-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUpdating ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 w-[min(92vw,360px)]">
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}
