import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AccountInvoice } from '@/types/accountInvoice';

type PaymentStatus = AccountInvoice['payment_status'];

interface InvoicePaymentStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
  compact?: boolean;
}

const InvoicePaymentStatusBadge: React.FC<InvoicePaymentStatusBadgeProps> = ({
  status,
  className,
  compact,
}) => {
  const isPaid = status === 'paid';

  return (
    <Badge
      variant="outline"
      className={cn(
        'shrink-0 capitalize',
        compact ? 'h-auto px-1.5 py-0 text-[10px] font-medium leading-tight' : 'font-normal',
        isPaid ? 'status-badge status-badge--confirmed' : 'status-badge status-badge--unconfirmed',
        className
      )}
    >
      {status}
    </Badge>
  );
};

export default InvoicePaymentStatusBadge;
