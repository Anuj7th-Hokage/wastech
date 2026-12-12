import { Recycle } from 'lucide-react';

export default function Logo({ height = 40, subtitle }) {
  return (
    <span className="workspace-brand">
      <span className="workspace-brand-mark" style={{ width: height, height }} aria-hidden="true">
        <Recycle size={Math.round(height * 0.58)} strokeWidth={2.2} />
      </span>
      <span className="workspace-brand-name">
        <strong>SG-Wastech</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </span>
  );
}
