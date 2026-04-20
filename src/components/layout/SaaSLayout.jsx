import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import ConfirmModal from './ConfirmModal';

export default function SaaSLayout({ children }) {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const handleLogout = async () => {
    setIsLogoutConfirmOpen(false);
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const guestNav = (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link
        to="/login"
        className="rounded-md border border-terracotta-300 px-3 py-2 text-sm font-medium text-terracotta-700 hover:bg-terracotta-50"
      >
        Login
      </Link>
      <Link
        to="/register"
        className="rounded-md bg-terracotta-600 px-3 py-2 text-sm font-medium text-white hover:bg-terracotta-700"
      >
        Sign Up
      </Link>
    </div>
  );

  const navItemClass = (path) => {
    const active = location.pathname === path;
    return `rounded-md px-3 py-2 text-sm font-medium transition ${
      active ? 'bg-terracotta-100 text-terracotta-800' : 'text-slate-600 hover:bg-terracotta-50 hover:text-terracotta-700'
    }`;
  };

  return (
    <div className="min-h-screen bg-terracotta-50 text-slate-800">
      <header className="border-b border-terracotta-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <Link to="/" className="text-lg font-semibold tracking-tight text-terracotta-800">
            DebugAI
          </Link>

          {currentUser ? (
            <>
              <nav className="flex flex-wrap items-center gap-1">
                <Link to="/" className={navItemClass('/')}>Analyze</Link>
                <Link to="/dashboard" className={navItemClass('/dashboard')}>Dashboard</Link>
                <Link to="/history" className={navItemClass('/history')}>History</Link>
                <Link to="/settings" className={navItemClass('/settings')}>Settings</Link>
              </nav>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="max-w-[12rem] truncate text-slate-500">{currentUser.email}</span>
                <button
                  onClick={() => setIsLogoutConfirmOpen(true)}
                  className="rounded-md border border-terracotta-300 px-3 py-2 font-medium text-terracotta-700 hover:bg-terracotta-50"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            guestNav
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {children}
      </main>

      <ConfirmModal
        isOpen={isLogoutConfirmOpen}
        title="Confirm Logout"
        message="Are you sure you want to log out?"
        confirmText="Logout"
        onConfirm={handleLogout}
        onCancel={() => setIsLogoutConfirmOpen(false)}
      />

      <Link
        to="/plans"
        aria-label="Plans"
        title="Plans"
        className="fixed bottom-4 right-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full border border-terracotta-400 bg-gradient-to-br from-terracotta-500 to-terracotta-600 text-xl text-white shadow-lg ring-4 ring-terracotta-100 transition hover:scale-105"
      >
        📋
      </Link>
    </div>
  );
}
