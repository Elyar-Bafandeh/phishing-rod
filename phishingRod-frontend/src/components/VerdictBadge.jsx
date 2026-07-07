import { verdictInfo, isPending, statusLabel } from '../lib/verdict';

// Compact form of the verdict scale. For a not-yet-resolved scan it shows a
// neutral blue "pending" badge with the current stage label, so an in-progress
// row never reads as a fourth verdict.
export default function VerdictBadge({ verdict, status, label }) {
  if (!verdict && status && isPending(status)) {
    return (
      <span className="badge badge-pending">
        <span className="badge-dot" />
        {label || statusLabel(status)}
      </span>
    );
  }
  if (!verdict && status === 'failed') {
    return (
      <span className="badge badge-pending">
        <span className="badge-dot" />
        Failed
      </span>
    );
  }

  const info = verdictInfo(verdict);
  return (
    <span className={`badge ${info.badgeClass}`}>
      <span className="badge-dot" />
      {label || info.label}
    </span>
  );
}
