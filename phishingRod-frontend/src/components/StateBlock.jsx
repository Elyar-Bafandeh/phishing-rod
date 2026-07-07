// Empty / error state frame. Speaks in the instrument's voice: what happened
// and what to do next, with an optional action.
export default function StateBlock({ glyph = '+', glyphColor, title, children, action }) {
  return (
    <div className="state-block">
      <div className="glyph" style={glyphColor ? { color: glyphColor } : undefined}>
        {glyph}
      </div>
      <h4>{title}</h4>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
