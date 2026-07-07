// The Phishing Rod mark: a magnifier "glass" over a small rod/handle,
// built from the same primitives as the design system (no image asset).
export default function Logo({ large = false }) {
  return (
    <span className={`logo-mark${large ? ' lg' : ''}`} aria-hidden="true">
      <span className="logo-glass" />
      <span className="logo-handle" />
    </span>
  );
}
