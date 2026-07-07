import { useNavigate } from 'react-router-dom';
import { useScanFlow } from '../hooks/useScanFlow';
import { useToasts } from '../components/Toasts';
import { verdictInfo } from '../lib/verdict';
import { getDomain } from '../lib/format';
import ScanForm from '../components/ScanForm';
import Stepper from '../components/Stepper';
import Gauge from '../components/Gauge';
import Logo from '../components/Logo';

export default function ScanPage() {
  const navigate = useNavigate();
  const toasts = useToasts();

  const { phase, scan, error, submit, reset } = useScanFlow({
    onComplete: (final) => {
      const info = verdictInfo(final.verdict);
      const domain = final.domain || getDomain(final.submitted_url);
      toasts.push({
        title: 'Scan complete',
        body: `${domain} — ${info.tag.toLowerCase()}.`,
        color: info.color,
      });
    },
  });

  return (
    <div className="scan-stage">
      {phase === 'idle' && <InputPanel onSubmit={submit} error={error} />}
      {phase === 'scanning' && <ScanningPanel scan={scan} />}
      {phase === 'result' && (
        <ResultPanel scan={scan} onRescan={reset} onDetail={() => navigate(`/scans/${scan.uuid}`)} />
      )}
      {phase === 'failed' && <FailedPanel message={error?.message} onRetry={reset} />}
    </div>
  );
}

function InputPanel({ onSubmit, error }) {
  return (
    <section className="panel">
      <Logo large />
      <div className="eyebrow">url safety check</div>
      <h2 className="panel-title">Is this link safe?</h2>
      <p className="lede">
        Paste any URL and we&apos;ll check it against our phishing-detection models in real time.
      </p>
      <ScanForm onSubmit={onSubmit} serverError={error?.field === 'url' ? error.message : null} />
      <div className="trust-row">
        <span>No sign-up</span>
        <span aria-hidden="true">·</span>
        <span>Free &amp; instant</span>
        <span aria-hidden="true">·</span>
        <span>URLs never opened in your browser</span>
      </div>
    </section>
  );
}

function ScanningPanel({ scan }) {
  return (
    <section className="panel">
      <div className="url-block">{scan?.normalized_url || scan?.submitted_url}</div>
      <Stepper status={scan?.status} />
      <p className="hint">This usually takes 10–30 seconds.</p>
    </section>
  );
}

function ResultPanel({ scan, onRescan, onDetail }) {
  const domain = scan.domain || getDomain(scan.submitted_url);
  const info = verdictInfo(scan.verdict);
  return (
    <section className="panel">
      <div className="mono-sm">{domain}</div>
      <Gauge verdict={scan.verdict} confidence={scan.confidence} />
      <span className={`verdict-tag ${info.tagClass}`}>{info.tag}</span>
      <p className="verdict-desc">{info.desc(domain)}</p>
      <div className="row" style={{ gap: 10 }}>
        <button className="btn btn-secondary" type="button" onClick={onRescan}>
          Scan another URL
        </button>
        <button className="btn btn-ghost" type="button" onClick={onDetail}>
          View full report
        </button>
      </div>
    </section>
  );
}

function FailedPanel({ message, onRetry }) {
  return (
    <section className="panel">
      <div className="eyebrow error-eyebrow">scan failed</div>
      <h2 className="panel-title">Something went wrong</h2>
      <p className="lede">{message || "We couldn't complete this scan. Please try again."}</p>
      <button className="btn btn-secondary" type="button" onClick={onRetry}>
        Try again
      </button>
    </section>
  );
}
