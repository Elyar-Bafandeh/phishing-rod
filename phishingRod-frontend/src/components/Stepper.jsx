// Maps the backend scan statuses to four visible stages. Done steps get a
// check, the current step pulses, future steps stay neutral grey — never
// colored, because the outcome isn't known yet.
const STEPS = [
  'Validating URL',
  'Retrieving site data via urlscan.io',
  'Analyzing content features',
  'Scoring with ML models',
];

// backend status -> active stage index
const STATUS_TO_STEP = {
  queued: 0,
  processing: 0,
  submitted_to_urlscan: 1,
  waiting_for_urlscan: 1,
  urlscan_complete: 2,
  dom_fetched: 2,
  predicting: 3,
};

export default function Stepper({ status }) {
  const active = STATUS_TO_STEP[status] ?? 0;

  return (
    <ol className="stepper">
      {STEPS.map((label, i) => {
        const cls = i < active ? 'step is-done' : i === active ? 'step is-active' : 'step';
        return (
          <li key={label} className={cls}>
            <span className="step-dot" />
            <span className="step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
