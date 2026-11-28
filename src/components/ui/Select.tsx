import React from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  helperText?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  helperText,
  className = '',
  id,
  ...props
}) => {
  const selectId = id || React.useId();

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-[#222D28]">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={`w-full min-h-[46px] appearance-none rounded-2xl pr-4 pl-10 py-2.5 text-sm text-[#222D28] bg-white backdrop-blur-md border border-[#103B2E]/12 transition-all duration-150 focus:outline-none focus:bg-white focus:border-[#239477]/55 focus:ring-2 focus:ring-[#65C6A0]/20 cursor-pointer disabled:cursor-not-allowed ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[#FAF7F2] text-[#181E34]">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A516B]"
          aria-hidden="true"
        />
      </div>
      {helperText && <p className="text-xs text-[#4A516B] leading-relaxed">{helperText}</p>}
    </div>
  );
};
