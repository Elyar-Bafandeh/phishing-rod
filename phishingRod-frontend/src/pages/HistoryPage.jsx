import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listScans } from '../api/client';
import { isPending } from '../lib/verdict';
import { getDomain, timeAgo } from '../lib/format';
import VerdictBadge from '../components/VerdictBadge';
import ConfidenceBar from '../components/ConfidenceBar';
import StateBlock from '../components/StateBlock';

const REFRESH_MS = 4000;

export default function HistoryPage() {
  const navigate = useNavigate();
  const [scans, setScans] = useState(null); // null = loading
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('all');
  const timer = useRef(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    try {
      const data = await listScans();
      if (!alive.current) return;
      setScans(data);
      setError(false);
      // Keep refreshing only while something is still in progress.
      if (data.some((s) => isPending(s.status))) {
        timer.current = setTimeout(load, REFRESH_MS);
      }
    } catch {
      if (!alive.current) return;
      setError(true);
    }
  }

  const filtered = useMemo(() => {
    if (!scans) return [];
    if (filter === 'all') return scans;
    if (filter === 'pending') return scans.filter((s) => isPending(s.status) || s.status === 'failed');
    return scans.filter((s) => s.verdict === filter);
  }, [scans, filter]);

  return (
    <>
      <header className="page-head">
        <span className="eyebrow-page">history</span>
        <h1>Recent scans</h1>
        <p className="desc">
          The last 20 URLs checked by Phishing Rod. In-progress scans refresh automatically.
          Select a row to open its full report.
        </p>
      </header>

      <div className="toolbar">
        <div className="field">
          <label htmlFor="verdict-filter">Filter by verdict</label>
          <select
            id="verdict-filter"
            className="select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All verdicts</option>
            <option value="phishing">Phishing</option>
            <option value="suspicious">Suspicious</option>
            <option value="safe">Safe</option>
            <option value="pending">In progress</option>
          </select>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/')}>
          New scan
        </button>
      </div>

      {scans === null && !error && <TableSkeleton />}

      {error && (
        <StateBlock glyph="!" glyphColor="var(--red-text)" title="Couldn't load history"
          action={<button className="btn btn-secondary btn-sm" onClick={load}>Try again</button>}>
          We couldn&apos;t reach the API. Check that the backend is running and try again.
        </StateBlock>
      )}

      {scans && !error && scans.length === 0 && (
        <StateBlock glyph="＋" title="No scans yet"
          action={<button className="btn btn-primary btn-sm" onClick={() => navigate('/')}>Scan a URL</button>}>
          Run your first URL through Phishing Rod to see results here.
        </StateBlock>
      )}

      {scans && !error && scans.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>URL</th>
                <th>Verdict</th>
                <th>Confidence</th>
                <th>Scanned</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.uuid} onClick={() => navigate(`/scans/${s.uuid}`)}>
                  <td className="url-cell" title={s.submitted_url}>
                    {s.domain || getDomain(s.submitted_url)}
                  </td>
                  <td>
                    <VerdictBadge verdict={s.verdict} status={s.status} />
                  </td>
                  <td>
                    <ConfidenceBar verdict={s.verdict} confidence={s.confidence} />
                  </td>
                  <td className="time-cell">{timeAgo(s.created_at)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--muted-2)', cursor: 'default' }}>
                    No scans match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function TableSkeleton() {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr><th>URL</th><th>Verdict</th><th>Confidence</th><th>Scanned</th></tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, i) => (
            <tr key={i} style={{ cursor: 'default' }}>
              <td><div className="skeleton" style={{ width: '70%', height: 12 }} /></td>
              <td><div className="skeleton" style={{ width: 70, height: 18, borderRadius: 8 }} /></td>
              <td><div className="skeleton" style={{ width: 80, height: 8 }} /></td>
              <td><div className="skeleton" style={{ width: 56, height: 10 }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
