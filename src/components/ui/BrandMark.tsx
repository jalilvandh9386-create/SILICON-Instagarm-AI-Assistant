import React from 'react';
import brandImage from '@/src/assets/images/image_691d6469.jpg';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 30, className = '' }) => {
  return (
    <img
      src={brandImage}
      alt="Brand logo"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      style={{ display: 'block', width: size, height: size }}
    />
  );
};
