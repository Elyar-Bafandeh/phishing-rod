// Thin wrapper over the Laravel API.
//   POST /api/scans        -> 201 { data: { uuid, status, ... }, message }
//   GET  /api/scans/{uuid} -> 200 { data: { status, verdict, confidence, predictions, ... } }
//   GET  /api/scans        -> 200 { data: [ ... ] }   (limit 20, lightweight rows)
//
// Every endpoint wraps the payload in a `data` key (Laravel API Resources),
// so callers always get the unwrapped resource(s).

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// Raised for a non-2xx response. Carries the parsed body so callers can read
// Laravel's validation errors ({ message, errors: { url: [...] } }).
export class ApiError extends Error {
  constructor(message, { status, body } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    // Network / DNS / server-down — never surfaces a body.
    throw new ApiError('network', { status: 0 });
  }

  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    // Prefer the first field-level validation message, then the top-level
    // message, then a generic fallback.
    const firstError =
      body?.errors && Object.values(body.errors)[0]?.[0];
    const message = firstError || body?.message || `Request failed (${res.status})`;
    throw new ApiError(message, { status: res.status, body });
  }

  return body;
}

function unwrap(body) {
  return body && 'data' in body ? body.data : body;
}

export async function createScan(url) {
  const body = await request('/scans', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
  return unwrap(body);
}

export async function getScan(uuid) {
  const body = await request(`/scans/${encodeURIComponent(uuid)}`);
  return unwrap(body);
}

export async function listScans() {
  const body = await request('/scans');
  return unwrap(body) || [];
}
