import React from 'react';

export default function CodeInput({ code, setCode }) {
  return (
    <div>
      <label htmlFor="code" className="mb-2 block text-sm font-medium text-slate-700">Paste your code</label>
      <div className="overflow-hidden rounded-lg border border-terracotta-200 bg-slate-900">
        <div className="flex items-center gap-2 border-b border-slate-700 px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-terracotta-400"></span>
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300"></span>
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300"></span>
        </div>
        <textarea
          id="code"
          className="min-h-[14rem] w-full resize-y bg-transparent p-4 font-mono text-sm text-slate-100 outline-none"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck="false"
          placeholder="function init() {&#10;  // write logic here...&#10;}"
        ></textarea>
      </div>
    </div>
  );
}
