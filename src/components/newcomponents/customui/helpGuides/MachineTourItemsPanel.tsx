import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Package } from 'lucide-react';
import type { MachineItem } from '@/types/machineItem';
import { cn } from '@/lib/utils';

const sectionLabel = 'text-[10px] font-semibold uppercase tracking-wider text-muted-foreground';

export interface MachineTourItemsPanelProps {
  machineItems: MachineItem[];
}

/** Read-only items on machine — machines help tour sample (no API). */
const MachineTourItemsPanel: React.FC<MachineTourItemsPanelProps> = ({ machineItems }) => {
  const { t } = useTranslation('machines');

  const resolveRow = (mi: MachineItem) => ({
    name: mi.item_name ?? t('machineItemsItemFallback', { id: mi.item_id }),
    unit: mi.item_unit ?? '—',
  });

  return (
    <div className="space-y-2" data-help-tour="machines.detail-items">
      <p className={sectionLabel}>{t('detailItemsOnMachine')}</p>
      {!machineItems.length ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/15 py-10 text-center">
          <Package className="h-8 w-8 text-muted-foreground/35" />
          <p className="text-xs text-muted-foreground">{t('tourDetailMachineItemsEmpty')}</p>
        </div>
      ) : (
        <ul className="rounded-lg border border-border divide-y divide-border overflow-hidden">
          {machineItems.map((mi) => {
            const info = resolveRow(mi);
            const low = mi.req_qty != null && mi.qty < mi.req_qty;
            const defective = mi.defective_qty != null && mi.defective_qty > 0;
            return (
              <li
                key={mi.id}
                className={cn(
                  'flex items-center gap-1.5 pl-2 pr-2.5 py-2 min-h-[2.6rem]',
                  low && 'bg-destructive/[0.04]',
                )}
              >
                {low ? (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-destructive" aria-hidden />
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-snug text-card-foreground">
                    {info.name}
                    <span className="font-normal text-muted-foreground">
                      {' '}
                      · {info.unit}
                      {defective ? ` · ${mi.defective_qty} def` : ''}
                    </span>
                  </p>
                </div>
                <p className="shrink-0 text-sm tabular-nums leading-snug">
                  <span className={low ? 'text-destructive font-semibold' : 'text-card-foreground'}>
                    {mi.qty}
                  </span>
                  {mi.req_qty != null ? (
                    <span className="text-muted-foreground">/{mi.req_qty}</span>
                  ) : null}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default MachineTourItemsPanel;