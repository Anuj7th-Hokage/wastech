import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { getFormLocations } from '../../data/api';

export default function FormLinkBar({ kind }) {
  const locationId = getFormLocations()[0]?.id ?? 1;
  const path = kind === 'feedback'
    ? `/forms/feedback?locationId=${locationId}`
    : `/forms/complaint?locationId=${locationId}`;
  const href = `${window.location.origin}${path}`;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="portal-link-bar">
      <div className="portal-link-copy">
        <span>{kind === 'feedback' ? 'Public feedback form' : 'Public complaint form'}</span>
        <a href={href} target="_blank" rel="noreferrer">{href}</a>
      </div>
      <div className="portal-link-actions">
        <button type="button" className="btn" onClick={copy}>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy link'}
        </button>
        <a className="btn btn-primary" href={href} target="_blank" rel="noreferrer">
          <ExternalLink size={15} aria-hidden="true" /> Open form
        </a>
      </div>
    </div>
  );
}
