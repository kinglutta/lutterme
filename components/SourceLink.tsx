import React, { useState } from 'react';
import { Check, ExternalLink } from 'lucide-react';

interface SourceLinkProps {
  url: string;
  label?: React.ReactNode;
  className?: string;
  title?: string;
}

/**
 * Keeps original-source attribution available without sending the reader to
 * another site. The anchor retains a real href for inspection, but clicking it
 * copies the URL instead of navigating away from LUTTERME.
 */
const SourceLink: React.FC<SourceLinkProps> = ({
  url,
  label = 'Original source',
  className = '',
  title,
}) => {
  const [copied, setCopied] = useState(false);

  const handleClick = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('Copy this original source link:', url);
    }
  };

  return (
    <a
      href={url}
      onClick={handleClick}
      title={title || `Copy original source link: ${url}`}
      aria-label={`Copy original source link: ${url}`}
      className={className}
    >
      {copied ? <Check className="w-3 h-3" /> : <ExternalLink className="w-3 h-3" />}
      {copied ? ' Link copied' : label}
    </a>
  );
};

export default SourceLink;
