import React, { useState, useCallback } from 'react';
import { saveDebugSession } from '../../services/firestoreService';
import { useAuth } from '../../hooks/useAuth';

export default function SaveButton({ code, analysisResult, onSaveSuccess, onSaveError }) {
  const { currentUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [confidence, setConfidence] = useState(3);

  const handleSave = useCallback(async () => {
    if (!currentUser || !analysisResult) return;
    setSaving(true);
    try {
      const sessionData = {
        code,
        isLikelyCorrect: analysisResult.isLikelyCorrect,
        summary: analysisResult.summary,
        issues: analysisResult.issues,
        suggestions: analysisResult.suggestions,
        issueType: analysisResult.issueType || "General",
        language: analysisResult.language || "JavaScript",
        confidence
      };
      await saveDebugSession(currentUser.uid, sessionData);
      if (onSaveSuccess) onSaveSuccess();
    } catch (error) {
      console.error("Error saving session:", error);
      if (onSaveError) onSaveError();
      else alert('Failed to save session.');
    } finally {
      setSaving(false);
    }
  }, [currentUser, code, analysisResult, confidence, onSaveSuccess]);

  return (
    <div className="rounded-lg border border-terracotta-200 bg-white p-5">
      <h3 className="mb-4 text-base font-semibold text-slate-800">
        Save Session Stats
      </h3>
      <div className="mb-5 grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="confidence" className="mb-2 block text-sm font-medium text-slate-700">
            Your confidence: <span className="font-semibold text-slate-900">{confidence} / 5</span>
          </label>
          <input 
            type="range" 
            id="confidence" 
            className="w-full accent-terracotta-600" 
            min="1" 
            max="5" 
            value={confidence} 
            onChange={(e) => setConfidence(Number(e.target.value))}
          />
        </div>
        <div className="space-y-1 text-sm text-slate-600">
          <p>
            Tag: <span className="font-semibold text-terracotta-700">{analysisResult?.issueType || 'General'}</span>
          </p>
          <p>
            Language: <span className="font-semibold text-slate-800">{analysisResult?.language || 'JavaScript'}</span>
          </p>
        </div>
      </div>
      <button 
        onClick={handleSave} 
        disabled={saving} 
        className="w-full rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white hover:bg-terracotta-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save to History'}
      </button>
    </div>
  );
}
