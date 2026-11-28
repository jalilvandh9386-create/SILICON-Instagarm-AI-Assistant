import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  prefixNode?: React.ReactNode;
  suffixNode?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  helperText,
  error,
  prefixNode,
  suffixNode,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || React.useId();

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#222D28]"
        >
          {label}
        </label>
      )}
      <div
        className={`flex items-center min-h-[46px] rounded-2xl px-3.5 transition-all duration-150 bg-[#FFFDFA]/65 backdrop-blur-md border ${
          error
            ? 'border-[#FF7DAA] ring-2 ring-[#FF7DAA]/15'
              : 'border-[#103B2E]/12 bg-white focus-within:bg-white focus-within:border-[#239477]/55 focus-within:ring-2 focus-within:ring-[#65C6A0]/20'
        }`}
      >
        {prefixNode && <span className="ml-2 text-[#4A516B] shrink-0">{prefixNode}</span>}
        <input
          id={inputId}
          className={`w-full bg-transparent text-sm text-[#222D28] placeholder:text-[#66796F] focus:outline-none py-2 disabled:cursor-not-allowed ${className}`}
          {...props}
        />
        {suffixNode && <span className="mr-2 text-[#4A516B] shrink-0">{suffixNode}</span>}
      </div>
      {error ? (
        <p className="text-xs text-[#8F2E3B] font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#4A516B] leading-relaxed">{helperText}</p>
      ) : null}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  helperText,
  error,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || React.useId();

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#222D28]"
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={`w-full rounded-2xl px-4 py-3 text-sm text-[#222D28] placeholder:text-[#66796F] bg-white backdrop-blur-md border transition-all duration-150 focus:outline-none resize-y leading-relaxed disabled:cursor-not-allowed ${
          error
            ? 'border-[#FF7DAA] ring-2 ring-[#FF7DAA]/15'
            : 'border-[#103B2E]/12 focus:bg-white focus:border-[#239477]/55 focus:ring-2 focus:ring-[#65C6A0]/20'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-[#8F2E3B] font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#4A516B] leading-relaxed">{helperText}</p>
      ) : null}
    </div>
  );
};
