import React from 'react';
import { Link } from 'react-router-dom';
import SignupForm from '../components/auth/SignupForm';

export default function Register() {
  return (
    <div className="mx-auto w-full max-w-md rounded-lg border border-terracotta-200 bg-white p-6">
      <h2 className="text-xl font-semibold text-slate-800">Create Account</h2>
      <p className="mt-1 text-sm text-slate-600">Create your account to save analysis sessions.</p>
      <div className="mt-5">
        <SignupForm />
      </div>
      <p className="mt-4 text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-terracotta-700 hover:text-terracotta-800">
          Login here
        </Link>
      </p>
    </div>
  );
}
