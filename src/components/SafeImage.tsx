import { useState } from 'react';
import { SabaMark } from './SabaMark';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
  decoding,
  fetchPriority,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#131A26] via-[#0B1120] to-[#0E2420] p-6 text-center text-[#F8FAFC] ${className}`}
        role="img"
        aria-label={alt}
      >
        <SabaMark className="h-12 w-12" />
        {fallbackTitle && (
          <span className="font-display text-sm font-semibold text-[#E7CA67]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding ?? (loading === 'eager' ? 'sync' : 'async')}
      fetchPriority={fetchPriority ?? (loading === 'eager' ? 'high' : 'auto')}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
