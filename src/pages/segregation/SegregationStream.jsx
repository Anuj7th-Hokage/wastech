export default function SegregationStream({ stream, color = '#64748b' }) {
  return (
    <span className="stream-cell">
      <span className="stream-dot" style={{ backgroundColor: color }} aria-hidden="true" />
      <span>{stream}</span>
    </span>
  );
}
