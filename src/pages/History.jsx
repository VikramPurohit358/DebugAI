import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getUserSessions, deleteSession, updateSessionSummary } from '../services/firestoreService';
import Toast from '../components/layout/Toast';
import ConfirmModal from '../components/layout/ConfirmModal';

export default function History() {
  const { currentUser } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLanguage, setFilterLanguage] = useState('All');
  const [filterCorrectness, setFilterCorrectness] = useState('All');
  const [filterTag, setFilterTag] = useState('All');

  // Edit State
  const [editingId, setEditingId] = useState(null);
  const [editSummary, setEditSummary] = useState('');

  // Toast and Modal
  const [toast, setToast] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getUserSessions(currentUser.uid);
      setSessions(data);
    } catch (err) {
      setError("Failed to load history.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      fetchHistory();
    }
  }, [currentUser, fetchHistory]);

  const confirmDelete = (sessionId) => setConfirmDeleteId(sessionId);

  const handleConfirmDelete = async () => {
    const sessionId = confirmDeleteId;
    setConfirmDeleteId(null);
    if (!sessionId) return;
    try {
      await deleteSession(currentUser.uid, sessionId);
      setSessions(prev => prev.filter(s => s.id !== sessionId));
      setToast({ message: 'Session deleted', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to delete session', type: 'error' });
    }
  };

  const startEdit = (session) => {
    setEditingId(session.id);
    setEditSummary(session.summary);
  };

  const handleSaveEdit = async (sessionId) => {
    if (!editSummary.trim()) return;
    try {
      await updateSessionSummary(currentUser.uid, sessionId, editSummary);
      setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, summary: editSummary } : s));
      setEditingId(null);
      setToast({ message: 'Session renamed strictly', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to rename session', type: 'error' });
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditSummary('');
  };

  const uniqueTags = useMemo(() => {
    const tags = new Set(sessions.map(s => s.tag || s.issueType || 'General'));
    return ['All', ...Array.from(tags)];
  }, [sessions]);

  const uniqueLangs = useMemo(() => {
    const langs = new Set(sessions.map(s => s.language || 'JavaScript'));
    return ['All', ...Array.from(langs)];
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      const matchSearch = session.summary?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (session.tag || session.issueType || 'General').toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchLang = filterLanguage === 'All' || (session.language || 'JavaScript') === filterLanguage;
      
      let matchCorrectness = true;
      if (filterCorrectness === 'Correct') matchCorrectness = session.isLikelyCorrect === true;
      if (filterCorrectness === 'Incorrect') matchCorrectness = session.isLikelyCorrect === false;

      const tag = session.tag || session.issueType || 'General';
      const matchTag = filterTag === 'All' || tag === filterTag;

      return matchSearch && matchLang && matchCorrectness && matchTag;
    });
  }, [sessions, searchTerm, filterLanguage, filterCorrectness, filterTag]);

  const formatDateTime = (createdAt) => {
    if (!createdAt) return 'Unknown date';
    if (typeof createdAt.toDate === 'function') return createdAt.toDate().toLocaleString();
    return 'Unknown date';
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold text-slate-800">History</h1>
        <p className="text-sm text-slate-600">Manage and review your saved analysis sessions.</p>
      </header>

      <div className="rounded-lg border border-terracotta-200 bg-white p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Search</label>
            <input
              type="text"
              placeholder="Summary or tag"
              className="w-full rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring sm:w-52"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Language</label>
            <select className="rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring" value={filterLanguage} onChange={e => setFilterLanguage(e.target.value)}>
              {uniqueLangs.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Tag</label>
            <select className="rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring" value={filterTag} onChange={e => setFilterTag(e.target.value)}>
              {uniqueTags.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Status</label>
            <select className="rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring" value={filterCorrectness} onChange={e => setFilterCorrectness(e.target.value)}>
              <option value="All">All</option>
              <option value="Correct">Correct</option>
              <option value="Incorrect">Issues Found</option>
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-terracotta-200 bg-white p-4">
        {loading ? (
          <div className="space-y-3">
            <div className="h-28 animate-pulse rounded-md bg-terracotta-100"></div>
            <div className="h-28 animate-pulse rounded-md bg-terracotta-100"></div>
            <div className="h-28 animate-pulse rounded-md bg-terracotta-100"></div>
          </div>
        ) : error ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : sessions.length === 0 ? (
          <div className="py-8 text-center">
            <h3 className="text-base font-semibold text-slate-800">No records found</h3>
            <p className="mt-1 text-sm text-slate-600">You haven't saved any sessions yet.</p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No sessions match your filter criteria.</p>
        ) : (
          <div className="space-y-3">
            {filteredSessions.map(session => {
              const isMismatch = session.confidence >= 4 && !session.isLikelyCorrect;
              return (
              <div key={session.id} className="rounded-lg border border-terracotta-200 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-terracotta-100 px-2 py-0.5 text-xs font-medium text-terracotta-700">
                      {session.tag || session.issueType || 'General'}
                    </span>
                    <span className="rounded-full border border-terracotta-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {session.language || 'JavaScript'}
                    </span>
                    <span className="rounded-full border border-terracotta-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                      Confidence {session.confidence || 0}/5
                    </span>
                    {isMismatch && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                        Overconfident
                      </span>
                    )}
                  </div>
                  <div className="flex gap-4 text-sm">
                    <button onClick={() => startEdit(session)} className="font-medium text-slate-500 hover:text-slate-700">Rename</button>
                    <button onClick={() => confirmDelete(session.id)} className="font-medium text-red-600 hover:text-red-700">Delete</button>
                  </div>
                </div>
                
                <div className="mb-3">
                  {editingId === session.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                       <input
                         type="text"
                         className="flex-1 rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring"
                         value={editSummary}
                         onChange={e => setEditSummary(e.target.value)}
                         autoFocus
                       />
                       <button className="rounded-md bg-terracotta-600 px-3 py-2 text-sm font-medium text-white hover:bg-terracotta-700" onClick={() => handleSaveEdit(session.id)}>Save</button>
                       <button className="rounded-md border border-terracotta-300 px-3 py-2 text-sm font-medium text-terracotta-700 hover:bg-terracotta-50" onClick={cancelEdit}>Cancel</button>
                    </div>
                  ) : (
                    <p className="text-base font-semibold text-slate-800">{session.summary}</p>
                  )}
                </div>
                
                <details className="mb-3 rounded-md border border-terracotta-200 bg-terracotta-50 p-3">
                  <summary className="cursor-pointer text-sm font-semibold text-terracotta-700">
                    View Source Code
                  </summary>
                  <pre className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-900 p-3 text-xs text-slate-100">
                    {session.code}
                  </pre>
                </details>
                
                <div className={`rounded-md border px-3 py-3 ${session.isLikelyCorrect ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
                  <strong className={`text-sm ${session.isLikelyCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                    {session.isLikelyCorrect ? 'No Major Issues Detected' : 'Issues Detected:'}
                  </strong>
                  
                  {session.issues && session.issues.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                      {session.issues.map((issue, idx) => (
                        <li key={idx}>{issue}</li>
                      ))}
                    </ul>
                  )}
                  
                  {session.suggestions && session.suggestions.length > 0 && (
                    <>
                      <strong className="mt-3 block text-sm text-slate-600">Suggestions:</strong>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {session.suggestions.map((suggestion, idx) => (
                          <li key={idx}>{suggestion}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
                
                <div className="mt-3 text-right text-xs text-slate-500">Logged on: {formatDateTime(session.createdAt)}</div>
              </div>
            )})}
          </div>
        )}
      </div>
      
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 w-[min(92vw,360px)]">
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        </div>
      )}

      <ConfirmModal 
        isOpen={!!confirmDeleteId} 
        title="Confirm Delete"
        message="Are you sure you want to delete this session? This action cannot be undone."
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
}
