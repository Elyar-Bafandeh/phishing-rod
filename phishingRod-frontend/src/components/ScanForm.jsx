import { useState } from 'react';
import { normalizeUrl } from '../lib/format';

// The hero control. Pill-shaped, monospace input that echoes the URL it will
// scan. Does a light client-side normalize/validate before submitting; the
// backend is the real authority (SSRF + scheme checks) and its 422 message is
// surfaced here via `serverError`.
export default function ScanForm({ onSubmit, disabled, serverError }) {
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState(null);

  // Server error shows until the person edits the field again.
  const error = localError || serverError;

  function handleSubmit(e) {
    e.preventDefault();
    const url = normalizeUrl(value);
    if (!url) {
      setLocalError('Enter a URL to scan.');
      return;
    }
    setLocalError(null);
    onSubmit(url);
  }

  return (
    <>
      <form className="scan-form" onSubmit={handleSubmit} autoComplete="off">
        <input
          className="scan-input"
          type="text"
          name="url"
          placeholder="https://"
          inputMode="url"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (localError) setLocalError(null);
          }}
          aria-label="URL to scan"
          aria-invalid={error ? 'true' : undefined}
          autoFocus
        />
        <button className="btn btn-primary" type="submit" disabled={disabled}>
          Scan
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}
    </>
  );
}
