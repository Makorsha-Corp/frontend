import React from 'react';
import type { AccountHubRow } from '@/types/account';
import { TableCell, TableRow } from '@/components/ui/table';
import { ReferenceId } from '@/components/newcomponents/customui/ReferenceId';
import {
  HELP_GUIDE_SAMPLE_ROW_ATTR,
  HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT,
} from '@/features/helpGuides/helpGuideSession';

export interface AccountTourSampleHubRowProps {
  account: AccountHubRow;
  variant: 'overview' | 'payable' | 'receivable';
  formatCurrency: (value: number) => string;
  onOpenWorkspace: () => void;
}

function dispatchSampleRowClick(): void {
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT));
}

const AccountTourSampleHubRow: React.FC<AccountTourSampleHubRowProps> = ({
  account,
  variant,
  formatCurrency,
  onOpenWorkspace,
}) => {
  const open = () => {
    onOpenWorkspace();
    dispatchSampleRowClick();
  };

  const rollup = account.openBalance;
  const tags = account.account_tags ?? [];

  return (
    <TableRow
      className="cursor-pointer hover:bg-muted/30"
      data-help-tour={HELP_GUIDE_SAMPLE_ROW_ATTR}
      onClick={open}
    >
      <TableCell>
        <ReferenceId size="sm">{account.id}</ReferenceId>
      </TableCell>
      <TableCell className="font-medium">{account.name}</TableCell>
      <TableCell className="text-muted-foreground">{account.account_code || '-'}</TableCell>
      <TableCell>{account.primary_contact_person || '-'}</TableCell>
      <TableCell>-</TableCell>
      {variant === 'overview' ? (
        <>
          <TableCell>
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="mr-1 rounded px-1.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: tag.color ? `${tag.color}20` : undefined,
                  color: tag.color || undefined,
                }}
              >
                {tag.name}
              </span>
            ))}
          </TableCell>
          <TableCell className="text-sm tabular-nums">
            {rollup.payableOutstanding > 0 ? `Pay ${formatCurrency(rollup.payableOutstanding)}` : '-'}
          </TableCell>
        </>
      ) : null}
      {variant === 'payable' ? (
        <>
          <TableCell className="text-right tabular-nums">{formatCurrency(rollup.payableOutstanding)}</TableCell>
          <TableCell className="text-right tabular-nums">{rollup.openPayableCount}</TableCell>
        </>
      ) : null}
      {variant === 'receivable' ? (
        <>
          <TableCell className="text-right tabular-nums">{formatCurrency(rollup.receivableOutstanding)}</TableCell>
          <TableCell className="text-right tabular-nums">{rollup.openReceivableCount}</TableCell>
        </>
      ) : null}
      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
        <span className="text-xs text-muted-foreground">Open</span>
      </TableCell>
    </TableRow>
  );
};

export default AccountTourSampleHubRow;