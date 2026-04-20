import React, { useState, useEffect } from 'react';
import CodeInput from '../components/debug/CodeInput';
import DebugOutput from '../components/debug/DebugOutput';
import SaveButton from '../components/debug/SaveButton';
import { analyzeCode } from '../services/analyzeService';
import { useAuth } from '../hooks/useAuth';
import Toast from '../components/layout/Toast';

const loadingSteps = ["Analyzing code architecture...", "Detecting structural flaws...", "Evaluating performance patterns...", "Finalizing intelligent report..."];

export default function Home() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [loading, setLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [toast, setToast] = useState(null);
  const { currentUser } = useAuth(); // Auth hook

  useEffect(() => {
    let interval;
    if (loading) {
      setLoadingStepIdx(0);
      interval = setInterval(() => {
        setLoadingStepIdx(prev => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setToast({ message: 'Please provide some code to analyze.', type: 'error' });
      return;
    }
    setLoading(true); 
    try {
      // Pass the user's logged-in status natively as boolean
      const result = await analyzeCode(code, language, !!currentUser);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Error analyzing code', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const clearFields = () => {
    setCode('');
    setAnalysisResult(null);
  };

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-800">Code Analyzer</h1>
        <p className="text-sm text-slate-600">
          Paste code and run a quick analysis.
          {currentUser ? ' Signed in mode enabled.' : ' Guest mode uses basic checks.'}
        </p>
      </header>

      <div className="rounded-lg border border-terracotta-200 bg-white p-4 sm:p-5">
        <CodeInput code={code} setCode={setCode} />

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="min-w-[10rem] flex-1 sm:max-w-[14rem]">
             <select 
              className="w-full rounded-md border border-terracotta-200 bg-white px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring"
              value={language} 
              onChange={e => setLanguage(e.target.value)}
            >
              <option value="JavaScript">JavaScript</option>
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="C++">C++</option>
            </select>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white hover:bg-terracotta-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Analyzing...' : 'Analyze Code'}
          </button>
          <button
            onClick={clearFields}
            disabled={loading}
            className="rounded-md border border-terracotta-300 px-4 py-2 text-sm font-medium text-terracotta-700 hover:bg-terracotta-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Clear
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-lg border border-terracotta-200 bg-white px-4 py-6 text-center text-sm text-slate-600">
          {loadingSteps[loadingStepIdx]}
        </div>
      ) : analysisResult ? (
        <div className="space-y-4">
          <DebugOutput analysisResult={analysisResult} />

          {currentUser && (
            <SaveButton 
              code={code} 
              analysisResult={analysisResult} 
              onSaveSuccess={() => setToast({ message: 'Session saved successfully!', type: 'success' })} 
              onSaveError={() => setToast({ message: 'Failed to save session.', type: 'error' })}
            />
          )}
        </div>
      ) : null}

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 w-[min(92vw,360px)]">
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}
