import { verdictInfo } from '../lib/verdict';
import { clampPct } from '../lib/format';

// The gauge's fill logic shrunk to a scoreboard bar for dense list rows.
// A pending/failed row shows an em-dash instead of a fake reading.
export default function ConfidenceBar({ verdict, confidence }) {
  if (verdict == null || confidence == null) {
    return (
      <div className="conf-cell">
        <span style={{ fontSize: 12, color: 'var(--muted-2)' }}>—</span>
      </div>
    );
  }
  const info = verdictInfo(verdict);
  const pct = clampPct(confidence);
  return (
    <div className="conf-cell">
      <div className="conf-bar">
        <div className="conf-bar-fill" style={{ width: `${pct}%`, background: info.color }} />
      </div>
      <span style={{ fontSize: 12, color: 'var(--muted)' }}>{Math.round(pct)}%</span>
    </div>
  );
}
