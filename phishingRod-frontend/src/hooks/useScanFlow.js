import { useCallback, useEffect, useRef, useState } from 'react';
import { createScan, getScan, ApiError } from '../api/client';

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_MS = 90000; // urlscan.io can take a while; give it room.

// Drives the hero scan flow as an explicit state machine:
//   idle → scanning → result | failed
// `scanning` carries the live scan object so the stepper can track status.
export function useScanFlow({ onComplete } = {}) {
  const [phase, setPhase] = useState('idle'); // idle | scanning | result | failed
  const [scan, setScan] = useState(null);
  const [error, setError] = useState(null); // { field?: string, message: string }

  const pollTimer = useRef(null);
  const startedAt = useRef(0);
  const alive = useRef(true);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(pollTimer.current);
    };
  }, []);

  const reset = useCallback(() => {
    clearTimeout(pollTimer.current);
    setPhase('idle');
    setScan(null);
    setError(null);
  }, []);

  const fail = useCallback((message) => {
    clearTimeout(pollTimer.current);
    if (!alive.current) return;
    setError({ message });
    setPhase('failed');
  }, []);

  const poll = useCallback(
    async (uuid) => {
      if (Date.now() - startedAt.current > MAX_POLL_MS) {
        fail('This scan is taking longer than expected. Please try again.');
        return;
      }
      try {
        const next = await getScan(uuid);
        if (!alive.current) return;

        if (next.status === 'completed') {
          setScan(next);
          setPhase('result');
          onCompleteRef.current?.(next);
          return;
        }
        if (next.status === 'failed') {
          fail(next.error_message || "We couldn't complete this scan. Please try again.");
          return;
        }

        setScan(next); // keep the stepper in sync with the live status
        pollTimer.current = setTimeout(() => poll(uuid), POLL_INTERVAL_MS);
      } catch {
        fail('We lost connection while checking this URL. Please try again.');
      }
    },
    [fail],
  );

  const submit = useCallback(
    async (url) => {
      setError(null);
      setPhase('scanning');
      setScan({ submitted_url: url, normalized_url: url, status: 'queued' });

      try {
        const created = await createScan(url);
        if (!alive.current) return;
        setScan((prev) => ({ ...prev, ...created }));
        startedAt.current = Date.now();
        pollTimer.current = setTimeout(() => poll(created.uuid), POLL_INTERVAL_MS);
      } catch (err) {
        if (!alive.current) return;
        // A 422 is a validation problem with the URL itself — send the person
        // back to the input with the field message rather than the failed panel.
        if (err instanceof ApiError && err.status === 422) {
          setError({ field: 'url', message: err.message });
          setPhase('idle');
          return;
        }
        fail("We couldn't submit this URL for scanning. Please check your connection and try again.");
      }
    },
    [fail, poll],
  );

  return { phase, scan, error, submit, reset };
}
