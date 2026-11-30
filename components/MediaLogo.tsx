import React, { useEffect, useState } from 'react';

interface MediaLogoProps {
  src?: string;
  name: string;
  className?: string;
}

const initials = (name: string): string =>
  name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || 'GM';

/** Shows a broadcaster logo, with a deterministic text fallback when unavailable. */
const MediaLogo: React.FC<MediaLogoProps> = ({ src, name, className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-ghana-green via-ghana-green/90 to-black text-white font-black ${className}`}
        role="img"
        aria-label={`${name} logo placeholder`}
      >
        <span className="text-[0.9em] tracking-wide">{initials(name)}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} logo`}
      className={`object-cover bg-gray-100 dark:bg-gray-800 ${className}`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

export default MediaLogo;
