import React from 'react';

export default function Plans() {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold text-slate-800">Plans</h1>
        <p className="text-sm text-slate-600">Choose the plan that fits your usage.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-terracotta-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-800">Starter</h2>
          <p className="mt-2 text-2xl font-semibold text-slate-900">$0</p>
          <p className="mt-2 text-sm text-slate-600">Basic analysis and history.</p>
          <button
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white opacity-60"
          >
            Choose Plan
          </button>
        </div>

        <div className="rounded-lg border-2 border-terracotta-400 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-800">Pro</h2>
          <p className="mt-2 text-2xl font-semibold text-terracotta-700">$12/mo</p>
          <p className="mt-2 text-sm text-slate-600">More analyses and deeper AI checks.</p>
          <button
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white opacity-60"
          >
            Choose Plan
          </button>
        </div>

        <div className="rounded-lg border border-terracotta-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-800">Enterprise</h2>
          <p className="mt-2 text-2xl font-semibold text-slate-900">Custom</p>
          <p className="mt-2 text-sm text-slate-600">Team usage and advanced controls.</p>
          <button
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white opacity-60"
          >
            Choose Plan
          </button>
        </div>
      </div>
    </div>
  );
}
