import React from 'react';
import { AlertCircle, CheckCircle2, Clock3, Unplug } from 'lucide-react';
import type { InstagramConnectionStatus } from '../../types';

interface StatusIndicatorProps {
  status: InstagramConnectionStatus;
  compact?: boolean;
}

const statusMeta: Record<
  InstagramConnectionStatus,
  {
    label: string;
    colorClass: string;
    Icon: React.FC<{ size?: number; className?: string }>;
  }
> = {
  connected: {
    label: 'متصل و تاییدشده',
    colorClass: 'text-[#176B50]',
    Icon: CheckCircle2,
  },
  pending: {
    label: 'در انتظار تایید متا',
    colorClass: 'text-[#8A6818]',
    Icon: Clock3,
  },
  error: {
    label: 'خطا در اتصال',
    colorClass: 'text-[#A83E4C]',
    Icon: AlertCircle,
  },
  disconnected: {
    label: 'متصل نشده',
    colorClass: 'text-[#4A516B]',
    Icon: Unplug,
  },
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, compact = false }) => {
  const { label, colorClass, Icon } = statusMeta[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 font-medium ${compact ? 'text-xs' : 'text-sm'} ${colorClass}`}>
      <Icon size={compact ? 14 : 16} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
