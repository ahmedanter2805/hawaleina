import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'accent';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#8B5E3C] text-white hover:bg-[#744D30] shadow-sm border border-transparent',
  accent:
    'bg-[#C0703A] text-white hover:bg-[#A85D2B] shadow-sm border border-transparent',
  secondary:
    'bg-[#EFE2CC] text-[#4A3426] hover:bg-[#E7D4B5] border border-[#E3D3BC]',
  outline:
    'bg-white text-[#4A3426] hover:bg-[#FAF5EA] border border-[#8B5E3C]',
  danger:
    'bg-[#FCECEC] text-[#B83B3B] hover:bg-[#F9DADA] border border-[#F3C5C5]',
  ghost:
    'bg-transparent text-[#4A3426] hover:bg-[#EFE2CC]/70 border border-transparent',
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  fullWidth = false,
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
