import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'champagne' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#176B50] text-white shadow-[0_10px_22px_-10px_rgba(7,31,24,0.38)] border border-[#176B50] hover:bg-[#103B2E] hover:border-[#103B2E]',
  secondary:
    'bg-white text-[#222D28] border border-[#103B2E]/12 shadow-[0_8px_20px_-12px_rgba(7,31,24,0.18)] hover:bg-[#EDF5EF] hover:border-[#239477]/30',
  champagne:
    'bg-[#B7E7D0] text-[#071F18] border border-[#65C6A0] shadow-[0_8px_18px_-10px_rgba(23,107,80,0.28)] hover:bg-[#65C6A0]',
  ghost:
    'bg-transparent text-[#222D28] hover:bg-[#EDF5EF] border border-transparent hover:border-[#103B2E]/10',
  danger:
    'bg-[#FFF5F5] text-[#A83E4C] border border-[#A83E4C]/25 hover:bg-[#FDEBEC]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-4 py-1.5 text-xs rounded-xl gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-sm rounded-2xl gap-2',
  lg: 'min-h-[48px] px-6 py-3 text-sm rounded-2xl gap-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.985] disabled:brightness-90 disabled:cursor-not-allowed disabled:active:scale-100 disabled:shadow-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span
          className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
          aria-hidden="true"
        />
      ) : (
        icon
      )}
      <span>{children}</span>
    </button>
  );
};
