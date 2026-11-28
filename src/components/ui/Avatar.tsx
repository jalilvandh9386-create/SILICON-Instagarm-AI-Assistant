import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  fallbackText: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  fallbackText,
  size = 'md',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        aria-label={alt}
        className={`inline-flex items-center justify-center rounded-full bg-[#103B2E] text-white font-semibold border border-[#65C6A0]/40 shrink-0 ${sizeClasses[size]} ${className}`}
      >
        {fallbackText.slice(0, 2)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`rounded-full object-cover border border-white/80 shadow-sm shrink-0 ${sizeClasses[size]} ${className}`}
    />
  );
};
