import { STREAM_COLORS } from '../utils/streams';

export default function StreamDot({ stream, showName = true }) {
  if (!stream || stream === '-') {
    return <span>-</span>;
  }
  const color = STREAM_COLORS[stream] || '#64748b';
  return (
    <span className="stream-cell">
      <span className="stream-dot" style={{ background: color }} aria-hidden />
      {showName ? <span>{stream}</span> : null}
    </span>
  );
}
