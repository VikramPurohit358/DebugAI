import React from 'react';
import { Link } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';

export default function Login() {
  return (
    <div className="mx-auto w-full max-w-md rounded-lg border border-terracotta-200 bg-white p-6">
      <h2 className="text-xl font-semibold text-slate-800">Login</h2>
      <p className="mt-1 text-sm text-slate-600">Access your code analysis dashboard.</p>
      <div className="mt-5">
        <LoginForm />
      </div>
      <p className="mt-4 text-sm text-slate-600">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-terracotta-700 hover:text-terracotta-800">
          Register here
        </Link>
      </p>
    </div>
  );
}
