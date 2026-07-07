import { verdictInfo } from '../lib/verdict';
import { clampPct } from '../lib/format';

// The signature instrument face. A conic-gradient ring fills to `confidence`%
// in the verdict color; the number and color encode the same reading so it's
// never ambiguous. Caption flips between "confidence" and "phishing risk".
export default function Gauge({ verdict, confidence, small = false }) {
  const info = verdictInfo(verdict);
  const pct = clampPct(confidence);
  const ring = {
    background: `conic-gradient(${info.color} 0% ${pct}%, var(--track) ${pct}% 100%)`,
  };

  return (
    <div className="gauge-wrap">
      <div
        className={`gauge${small ? ' sm' : ''}`}
        role="img"
        aria-label={`${info.tag}, ${Math.round(pct)}% ${info.caption}`}
      >
        <div className="gauge-ring" style={ring} />
        <div className="gauge-center">
          <div className="gauge-value">{Math.round(pct)}%</div>
          <div className="gauge-caption">{info.caption}</div>
        </div>
      </div>
      <div className="gauge-label" style={{ color: info.textColor }}>
        {info.tag}
      </div>
    </div>
  );
}
