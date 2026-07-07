// The verdict language, in one place. Colors map to the design-system
// verdict scale (red/amber/green) and the copy is the instrument's voice:
// what it found and what to do next — never an apology, never hype.

export const VERDICT = {
  phishing: {
    key: 'phishing',
    tag: 'Likely Phishing',
    label: 'Phishing',
    badgeClass: 'badge-phishing',
    tagClass: 'verdict-phishing',
    color: 'var(--red)',
    textColor: 'var(--red-text)',
    // A high number here is confidence in the *threat*.
    caption: 'confidence',
    desc: (domain) =>
      `Strong phishing signals were detected on ${domain}. Do not enter passwords, ` +
      `payment details, or personal information on this site.`,
  },
  suspicious: {
    key: 'suspicious',
    tag: 'Suspicious',
    label: 'Suspicious',
    badgeClass: 'badge-suspicious',
    tagClass: 'verdict-suspicious',
    color: 'var(--amber)',
    textColor: 'var(--amber-text)',
    caption: 'confidence',
    desc: (domain) =>
      `${domain} shows some risk indicators. Proceed carefully and avoid entering ` +
      `credentials until you are sure it is legitimate.`,
  },
  safe: {
    key: 'safe',
    tag: 'Looks Safe',
    label: 'Safe',
    badgeClass: 'badge-safe',
    tagClass: 'verdict-safe',
    color: 'var(--green)',
    textColor: 'var(--green-text)',
    // For a safe verdict the same number is residual *phishing risk* — the
    // caption flips so the reading stays honest either way.
    caption: 'phishing risk',
    desc: (domain) =>
      `No significant phishing indicators were found on ${domain}. Standard security ` +
      `habits are still worth keeping.`,
  },
};

export function verdictInfo(verdict) {
  return VERDICT[String(verdict || '').toLowerCase()] || VERDICT.safe;
}

// Statuses that are not yet a verdict — rendered neutral (blue), never as risk.
export const PENDING_STATUSES = new Set([
  'queued',
  'processing',
  'submitted_to_urlscan',
  'waiting_for_urlscan',
  'urlscan_complete',
  'dom_fetched',
  'predicting',
]);

export function isPending(status) {
  return PENDING_STATUSES.has(status);
}

// Human label for a pending status, for the history table / toasts.
const STATUS_LABEL = {
  queued: 'Queued',
  processing: 'Processing',
  submitted_to_urlscan: 'Submitting',
  waiting_for_urlscan: 'Retrieving',
  urlscan_complete: 'Retrieved',
  dom_fetched: 'Analyzing',
  predicting: 'Scoring',
  completed: 'Completed',
  failed: 'Failed',
};

export function statusLabel(status) {
  return STATUS_LABEL[status] || status;
}
