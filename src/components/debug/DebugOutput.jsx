import React from 'react';

export default function DebugOutput({ analysisResult }) {
  if (!analysisResult) return null;
  const { isLikelyCorrect, summary, issues, suggestions, issueType } = analysisResult;

  return (
    <div className="rounded-lg border border-terracotta-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-terracotta-100 pb-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800">
          Analysis Result
          {issueType && <span className="rounded-full border border-terracotta-200 bg-terracotta-50 px-2 py-0.5 text-xs font-medium text-terracotta-700">{issueType}</span>}
        </h3>
        {isLikelyCorrect !== undefined && (
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isLikelyCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
            {isLikelyCorrect ? 'Likely Correct' : 'Issues Found'}
          </span>
        )}
      </div>
      
      <p className="mb-4 text-sm font-medium text-slate-700">{summary}</p>
      
      {issues && issues.length > 0 && (
        <details className="mb-3 rounded-md border border-red-200 bg-red-50 p-3" open>
          <summary className="cursor-pointer text-sm font-semibold text-red-700">
            Detected Issues ({issues.length})
          </summary>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-red-700">
            {issues.map((issue, idx) => (
               <li key={idx}>{issue}</li>
            ))}
          </ul>
        </details>
      )}

      {suggestions && suggestions.length > 0 && (
        <details className="rounded-md border border-terracotta-200 bg-terracotta-50 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-terracotta-700">
            Suggestions for Improvement ({suggestions.length})
          </summary>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {suggestions.map((suggestion, idx) => (
               <li key={idx}>{suggestion}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
