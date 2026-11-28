import React from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}) => {
  return (
    <label
      className={`flex items-center justify-between gap-4 select-none ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      {(label || description) && (
        <div className="space-y-0.5">
          {label && <span className="block text-sm font-semibold text-[#181E34]">{label}</span>}
          {description && (
            <span className="block text-xs text-[#4A516B] leading-relaxed">{description}</span>
          )}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full p-1 transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] border ${
          checked
            ? 'bg-[#176B50] border-[#176B50]'
            : 'bg-[#EDF5EF] border-[#103B2E]/18'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            checked
              ? '-translate-x-6 bg-[#B7E7D0] shadow-[0_0_8px_rgba(101,198,160,0.42)]'
              : 'translate-x-0 bg-white'
          }`}
        />
      </button>
    </label>
  );
};
