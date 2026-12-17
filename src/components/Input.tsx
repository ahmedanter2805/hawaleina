import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  rightSlot?: React.ReactNode;
}

export function Input({
  label,
  error,
  rightSlot,
  id,
  className = '',
  ...rest
}: InputProps) {
  return (
    <div className="mb-4">
      {label ? (
        <label
          htmlFor={id}
          className="block text-[13px] font-bold text-[#4A3426] mb-1.5"
        >
          {label}
        </label>
      ) : null}
      <div
        className={`flex items-center min-h-[48px] rounded-xl bg-white border transition-colors px-3.5 ${
          error
            ? 'border-[#B83B3B]'
            : 'border-[#E3D3BC] focus-within:border-[#8B5E3C]'
        }`}
      >
        <input
          id={id}
          className={`w-full bg-transparent border-none outline-none py-2.5 text-[15px] text-[#2E2118] placeholder:text-[#6B5B4B]/70 ${className}`}
          {...rest}
        />
        {rightSlot ? <div className="ml-2 flex-shrink-0">{rightSlot}</div> : null}
      </div>
      {error ? (
        <p className="mt-1 text-xs font-semibold text-[#B83B3B]">{error}</p>
      ) : null}
    </div>
  );
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function TextAreaField({
  label,
  error,
  helperText,
  id,
  className = '',
  ...rest
}: TextAreaProps) {
  return (
    <div className="mb-4">
      {label ? (
        <label
          htmlFor={id}
          className="block text-[13px] font-bold text-[#4A3426] mb-1.5"
        >
          {label}
        </label>
      ) : null}
      <div
        className={`rounded-xl bg-white border transition-colors px-3.5 py-2.5 ${
          error
            ? 'border-[#B83B3B]'
            : 'border-[#E3D3BC] focus-within:border-[#8B5E3C]'
        }`}
      >
        <textarea
          id={id}
          className={`w-full min-h-[112px] bg-transparent border-none outline-none text-[15px] text-[#2E2118] placeholder:text-[#6B5B4B]/70 resize-y leading-relaxed ${className}`}
          {...rest}
        />
      </div>
      {helperText ? (
        <p className="mt-1 text-xs text-[#6B5B4B] text-right">{helperText}</p>
      ) : null}
      {error ? (
        <p className="mt-1 text-xs font-semibold text-[#B83B3B]">{error}</p>
      ) : null}
    </div>
  );
}
