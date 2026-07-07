import { clampPct } from '../lib/format';

// Per-model detail from GET /api/scans/{uuid}. The verdict is a weighted
// fusion of two independent models (URL + enhanced-HTML); this panel shows
// each model's own phishing probability so the fused reading is explainable.
// On a URL-only fallback the HTML model was skipped (missing/too-small DOM).

const MODEL_META = {
  best_url_model: { label: 'URL model', hint: 'Reads the address itself — 29 lexical & host features.' },
  best_html_enhanced_model: { label: 'Content model', hint: 'Reads the page DOM — 69 enhanced-HTML features.' },
};

function metaFor(name) {
  const key = String(name || '').replace(/\.joblib$/, '');
  return MODEL_META[key] || { label: key || 'Model', hint: '' };
}

export default function ModelBreakdown({ predictions, urlOnlyFallback }) {
  if (!predictions || predictions.length === 0) return null;

  return (
    <div className="section-card">
      <h3>Per-model breakdown</h3>
      <div className="stack" style={{ gap: 14 }}>
        {predictions.map((p) => {
          const meta = metaFor(p.model_name);
          const phishing = clampPct(p.phishing_probability);
          const isPhish = String(p.label).toLowerCase() === 'phishing';
          const color = isPhish ? 'var(--red)' : 'var(--green)';
          return (
            <div key={p.model_name} className="stack" style={{ gap: 8 }}>
              <div className="row" style={{ justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ font: '600 13px var(--font-ui)', color: 'var(--text)' }}>{meta.label}</div>
                  <div style={{ font: '400 11.5px var(--font-ui)', color: 'var(--muted-2)', marginTop: 2 }}>
                    {meta.hint}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flex: 'none' }}>
                  <div style={{ font: '700 16px var(--font-display)', color }}>{Math.round(phishing)}%</div>
                  <div style={{ font: '600 9px var(--font-ui)', letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--muted-2)' }}>
                    phishing
                  </div>
                </div>
              </div>
              <div className="conf-bar" style={{ width: '100%' }}>
                <div className="conf-bar-fill" style={{ width: `${phishing}%`, background: color }} />
              </div>
              <div className="mono-sm">{p.model_name}{p.model_version ? ` · ${p.model_version}` : ''}</div>
            </div>
          );
        })}
      </div>

      {urlOnlyFallback && (
        <>
          <hr className="rule" />
          <p style={{ font: '400 12px/1.55 var(--font-ui)', color: 'var(--muted)', margin: 0 }}>
            The content model was skipped for this scan — no usable page content was
            retrieved — so the verdict comes from the URL model alone.
          </p>
        </>
      )}
    </div>
  );
}
