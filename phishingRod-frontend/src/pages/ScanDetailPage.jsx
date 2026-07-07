import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getScan, ApiError } from '../api/client';
import { isPending, verdictInfo, statusLabel } from '../lib/verdict';
import { getDomain, timeAgo } from '../lib/format';
import Gauge from '../components/Gauge';
import Stepper from '../components/Stepper';
import ModelBreakdown from '../components/ModelBreakdown';
import StateBlock from '../components/StateBlock';

const POLL_MS = 2500;

export default function ScanDetailPage() {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const [scan, setScan] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | notfound | error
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
  }, [uuid]);

  async function load() {
    try {
      const data = await getScan(uuid);
      if (!alive.current) return;
      setScan(data);
      setStatus('ready');
      if (isPending(data.status)) {
        timer.current = setTimeout(load, POLL_MS);
      }
    } catch (err) {
      if (!alive.current) return;
      if (err instanceof ApiError && err.status === 404) setStatus('notfound');
      else setStatus('error');
    }
  }

  if (status === 'loading') return <DetailSkeleton />;

  if (status === 'notfound') {
    return (
      <StateBlock glyph="?" title="Scan not found"
        action={<Link className="btn btn-secondary btn-sm" to="/history">Back to history</Link>}>
        No scan matches this identifier. It may have been removed.
      </StateBlock>
    );
  }

  if (status === 'error') {
    return (
      <StateBlock glyph="!" glyphColor="var(--red-text)" title="Couldn't load this scan"
        action={<button className="btn btn-secondary btn-sm" onClick={load}>Try again</button>}>
        We couldn&apos;t reach the API. Check that the backend is running and try again.
      </StateBlock>
    );
  }

  const domain = scan.domain || getDomain(scan.submitted_url);
  const pending = isPending(scan.status);
  const failed = scan.status === 'failed';
  const info = verdictInfo(scan.verdict);

  return (
    <>
      <header className="page-head">
        <span className="eyebrow-page">scan report</span>
        <h1>{domain}</h1>
        <p className="desc mono-sm" style={{ maxWidth: 640 }}>{scan.submitted_url}</p>
      </header>

      <div className="detail-grid">
        {/* Headline reading */}
        <div className="section-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
          {pending && (
            <>
              <div style={{ width: '100%' }}><Stepper status={scan.status} /></div>
              <p className="hint">Scan in progress — this page updates automatically.</p>
            </>
          )}
          {failed && (
            <>
              <div className="eyebrow error-eyebrow">scan failed</div>
              <h2 className="panel-title" style={{ fontSize: 22 }}>Couldn&apos;t complete</h2>
              <p className="verdict-desc">
                {scan.error_message || "This scan didn't finish. Try scanning the URL again."}
              </p>
            </>
          )}
          {!pending && !failed && (
            <>
              <Gauge verdict={scan.verdict} confidence={scan.confidence} small />
              <span className={`verdict-tag ${info.tagClass}`}>{info.tag}</span>
              <p className="verdict-desc">{info.desc(domain)}</p>
            </>
          )}
        </div>

        {/* Facts */}
        <div className="section-card">
          <h3>Details</h3>
          <dl className="fact-list">
            <Fact label="Status" value={statusLabel(scan.status)} />
            <Fact label="Domain" value={domain} mono />
            {scan.verdict && <Fact label="Verdict" value={info.label} />}
            {scan.confidence != null && (
              <Fact label={info.caption} value={`${Math.round(scan.confidence)}%`} />
            )}
            <Fact label="Submitted" value={timeAgo(scan.created_at)} />
            {scan.completed_at && <Fact label="Completed" value={timeAgo(scan.completed_at)} />}
            <Fact label="Scan ID" value={scan.uuid} mono small />
          </dl>
        </div>
      </div>

      {!pending && (
        <ModelBreakdown predictions={scan.predictions} urlOnlyFallback={scan.url_only_fallback} />
      )}

      <div className="row" style={{ gap: 10, marginTop: 24 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>Scan another URL</button>
        <Link className="btn btn-ghost btn-sm" to="/history">Back to history</Link>
      </div>
    </>
  );
}

function Fact({ label, value, mono, small }) {
  return (
    <div className="fact">
      <dt>{label}</dt>
      <dd className={mono ? 'mono' : undefined} style={small ? { fontSize: 11.5, wordBreak: 'break-all' } : undefined}>
        {value}
      </dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <>
      <header className="page-head">
        <div className="skeleton" style={{ width: 90, height: 12 }} />
        <div className="skeleton" style={{ width: 240, height: 28, marginTop: 10 }} />
      </header>
      <div className="detail-grid">
        <div className="section-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div className="skeleton" style={{ width: 130, height: 130, borderRadius: '50%' }} />
          <div className="skeleton" style={{ width: 120, height: 16 }} />
          <div className="skeleton" style={{ width: 220, height: 12 }} />
        </div>
        <div className="section-card">
          <div className="skeleton" style={{ width: 80, height: 10, marginBottom: 18 }} />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ width: '100%', height: 12, marginBottom: 12 }} />
          ))}
        </div>
      </div>
    </>
  );
}
