import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'white' | 'sand';
  padded?: boolean;
}

export function Card({
  tone = 'white',
  padded = true,
  className = '',
  children,
  ...rest
}: CardProps) {
  const bg =
    tone === 'sand'
      ? 'bg-[#EFE2CC] border-[#E3D3BC]'
      : 'bg-white border-[#E3D3BC]';

  return (
    <div
      className={`rounded-[16px] border shadow-[0_8px_24px_rgba(74,52,38,0.07)] ${bg} ${
        padded ? 'p-5' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
