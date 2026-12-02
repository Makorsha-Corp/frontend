import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

export type OrdersTableColumnAlign = 'left' | 'right' | 'center';

export interface OrdersOverviewTableColumn<T> {
  id: string;
  header: string;
  align?: OrdersTableColumnAlign;
  headerClassName?: string;
  cellClassName?: string;
  cell: (row: T) => React.ReactNode;
}

export interface OrdersOverviewTableProps<T extends { id: number | string }> {
  title: string;
  subtitle?: string;
  columns: OrdersOverviewTableColumn<T>[];
  rows: T[];
  onRowClick: (row: T) => void;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  emptyActions?: React.ReactNode;
  className?: string;
  cardClassName?: string;
  headerActions?: React.ReactNode;
  titleAddon?: React.ReactNode;
  hideHeader?: boolean;
  /** When true, table scrolls with parent instead of nested overflow-auto. */
  disableInnerScroll?: boolean;
  getRowClassName?: (row: T) => string;
  getRowDomProps?: (row: T) => React.HTMLAttributes<HTMLTableRowElement>;
}

function alignClass(align?: OrdersTableColumnAlign): string {
  if (align === 'right') return 'text-right';
  if (align === 'center') return 'text-center';
  return '';
}

function OrdersOverviewTable<T extends { id: number | string }>({
  title,
  subtitle,
  columns,
  rows,
  onRowClick,
  emptyMessage = 'No orders match these filters.',
  emptyIcon,
  emptyActions,
  className,
  cardClassName,
  headerActions,
  titleAddon,
  hideHeader = false,
  disableInnerScroll = false,
  getRowClassName,
  getRowDomProps,
}: OrdersOverviewTableProps<T>) {
  const hasToolbar = Boolean(headerActions || titleAddon);

  const tableContent = (
    <Table>
      <TableHeader className="sticky top-0 z-10 bg-card">
        <TableRow>
          {columns.map((col) => (
            <TableHead
              key={col.id}
              className={cn(alignClass(col.align), col.headerClassName)}
            >
              {col.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow
            key={row.id}
            className={cn('cursor-pointer hover:bg-muted/50', getRowClassName?.(row))}
            onClick={() => onRowClick(row)}
            {...getRowDomProps?.(row)}
          >
            {columns.map((col) => (
              <TableCell
                key={col.id}
                className={cn(alignClass(col.align), col.cellClassName)}
              >
                {col.cell(row)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <Card className={cn('border-border', cardClassName, className)}>
      {!hideHeader &&
        (hasToolbar ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <CardTitle className="text-base font-semibold leading-none">{title}</CardTitle>
              {titleAddon}
            </div>
            {headerActions ? (
              <div className="flex flex-wrap items-center gap-2 shrink-0">{headerActions}</div>
            ) : null}
          </div>
        ) : (
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">{title}</CardTitle>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </CardHeader>
        ))}
      <CardContent className="p-0 pb-4">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-muted-foreground">
            {emptyIcon}
            <p className="text-sm text-center">{emptyMessage}</p>
            {emptyActions ? <div className="mt-4 flex flex-wrap justify-center gap-2">{emptyActions}</div> : null}
          </div>
        ) : disableInnerScroll ? (
          tableContent
        ) : (
          <div className="max-h-full overflow-auto">
            {tableContent}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default OrdersOverviewTable;
