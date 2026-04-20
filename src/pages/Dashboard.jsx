import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getUserSessions } from '../services/firestoreService';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterLanguage, setFilterLanguage] = useState('All');

  useEffect(() => {
    if (currentUser) {
      getUserSessions(currentUser.uid).then(data => {
        setSessions(data);
        setLoading(false);
      }).catch(err => {
        console.error("Dashboard fetch error:", err);
        setLoading(false);
      });
    }
  }, [currentUser]);

  const stats = useMemo(() => {
    if (!sessions.length) return null;
    
    let correctCount = 0;
    let mismatchCount = 0;
    const tagCount = {};
    const langCount = {};

    sessions.forEach(s => {
      if (s.isLikelyCorrect) correctCount++;
      if (s.confidence >= 4 && !s.isLikelyCorrect) {
        mismatchCount++;
      }

      const tag = s.tag || s.issueType || 'General';
      tagCount[tag] = (tagCount[tag] || 0) + 1;
      const lang = s.language || 'JavaScript';
      langCount[lang] = (langCount[lang] || 0) + 1;
    });

    const percentCorrect = Math.round((correctCount / sessions.length) * 100);
    const topTag = Object.keys(tagCount).reduce((a, b) => tagCount[a] > tagCount[b] ? a : b);
    const topLang = Object.keys(langCount).reduce((a, b) => langCount[a] > langCount[b] ? a : b);

    let trend = "Stable";
    let trendDirection = "neutral";
    if (sessions.length >= 4) {
      const half = Math.floor(sessions.length / 2);
      const recentSessions = sessions.slice(0, half);
      const oldSessions = sessions.slice(half);
      const recentCorrect = recentSessions.filter(s => s.isLikelyCorrect).length / recentSessions.length;
      const oldCorrect = oldSessions.filter(s => s.isLikelyCorrect).length / oldSessions.length;
      if (recentCorrect > oldCorrect) {
        trend = "Improving";
        trendDirection = "up";
      } else if (recentCorrect < oldCorrect) {
        trend = "Declining";
        trendDirection = "down";
      }
    }

    return { total: sessions.length, percentCorrect, topTag, topLang, mismatchCount, trend, trendDirection };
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
      return matchSearch && matchLang;
    }).slice(0, 10);
  }, [sessions, searchTerm, filterLanguage]);

  const formatDate = (createdAt) => {
    if (!createdAt) return '-';
    if (typeof createdAt.toDate === 'function') return createdAt.toDate().toLocaleDateString();
    return '-';
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-600">Summary of your saved analysis sessions.</p>
        </div>
        <Link
          to="/"
          className="rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white hover:bg-terracotta-700"
        >
          New Analysis
        </Link>
      </header>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-24 animate-pulse rounded-lg border border-terracotta-200 bg-white"></div>
          ))}
        </div>
      ) : !stats ? (
        <div className="rounded-lg border border-terracotta-200 bg-white p-6 text-center">
          <h3 className="text-base font-semibold text-slate-800">No analysis data yet</h3>
          <p className="mt-1 text-sm text-slate-600">Run and save your first analysis to see metrics.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-terracotta-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.total}</p>
            </div>
            <div className="rounded-lg border border-terracotta-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Correctness</p>
              <p className="mt-1 text-2xl font-semibold text-terracotta-700">{stats.percentCorrect}%</p>
            </div>
            <div className="rounded-lg border border-terracotta-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Top Issue</p>
              <p className="mt-1 truncate text-base font-semibold text-slate-900">{stats.topTag}</p>
            </div>
            <div className="rounded-lg border border-terracotta-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Top Language</p>
              <p className="mt-1 text-base font-semibold text-slate-900">{stats.topLang}</p>
            </div>
          </div>

          <div className="rounded-lg border border-terracotta-200 bg-white p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <input
                type="text"
                className="w-full rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring sm:max-w-xs"
                placeholder="Search summary or tags"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                className="rounded-md border border-terracotta-200 px-3 py-2 text-sm outline-none ring-terracotta-200 focus:ring"
                value={filterLanguage}
                onChange={e => setFilterLanguage(e.target.value)}
              >
                {uniqueLangs.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <Link to="/history" className="ml-auto text-sm font-medium text-terracotta-700 hover:text-terracotta-800">
                View full history
              </Link>
            </div>

            {filteredSessions.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No sessions match current filters.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-terracotta-100 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-2 py-2">Summary</th>
                      <th className="px-2 py-2">Language</th>
                      <th className="px-2 py-2">Status</th>
                      <th className="px-2 py-2">Confidence</th>
                      <th className="px-2 py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSessions.map(session => (
                      <tr key={session.id} className="border-b border-terracotta-100 last:border-0">
                        <td className="px-2 py-3 text-slate-700">{session.summary || 'Untitled session'}</td>
                        <td className="px-2 py-3 text-slate-600">{session.language || 'JavaScript'}</td>
                        <td className="px-2 py-3">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${session.isLikelyCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {session.isLikelyCorrect ? 'Clean' : 'Issues'}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-slate-600">{session.confidence || 0}/5</td>
                        <td className="px-2 py-3 text-slate-500">{formatDate(session.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
