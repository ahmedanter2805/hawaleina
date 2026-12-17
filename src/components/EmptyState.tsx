import React from 'react';
import { Button } from './Button';

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="w-16 h-16 rounded-full bg-[#EFE2CC] text-[#8B5E3C] inline-flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="m-0 mb-1.5 text-lg font-bold text-[#4A3426]">{title}</h3>
      {subtitle ? (
        <p className="m-0 text-sm text-[#6B5B4B] max-w-sm leading-relaxed">
          {subtitle}
        </p>
      ) : null}
      {actionLabel && onAction ? (
        <Button onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
