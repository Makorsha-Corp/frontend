import type React from 'react';
import { MapPin, ShoppingCart, ArrowLeftRight } from 'lucide-react';
import type { ItemSummary } from '@/types/itemSummary';
import { formatMoney, formatQty } from '@/components/newcomponents/customui/item-details/itemDetailsFormatters';
import { OverviewKpiStrip } from '@/components/newcomponents/customui/item-details/sections/OverviewKpiStrip';

interface ItemsTourOverviewSectionProps {
  summary: ItemSummary;
  unit: string;
  showPlacement: boolean;
  showActivity: boolean;
}

function ItemsTourOverviewCard({
  icon: Icon,
  title,
  body,
  dataAttr,
}: {
  icon: typeof MapPin;
  title: string;
  body: React.ReactNode;
  dataAttr?: string;
}) {
  return (
    <div
      className="flex min-h-[140px] flex-col rounded-lg border border-border/80 bg-muted/20 p-3"
      data-help-tour={dataAttr}
    >
      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-card-foreground">
        <Icon className="h-4 w-4 text-brand-primary" />
        {title}
      </div>
      <div className="text-sm text-muted-foreground">{body}</div>
    </div>
  );
}

export function ItemsTourOverviewSection({
  summary,
  unit,
  showPlacement,
  showActivity,
}: ItemsTourOverviewSectionProps) {
  const storageRow = summary.inventory_rows[0];
  const machine = summary.machine_placements[0];
  const supplier = summary.supplier_stats.period.days_90.suppliers[0];
  const activity = summary.recent_activity[0];

  return (
    <div className="flex min-h-full flex-col gap-4" data-help-tour="items.tour-detail-overview">
      <OverviewKpiStrip summary={summary} unit={unit} />
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-3">
        <ItemsTourOverviewCard
          icon={MapPin}
          title="Placement"
          dataAttr={showPlacement ? 'items.tour-detail-overview-placement' : undefined}
          body={
            showPlacement && storageRow ? (
              <p>
                {storageRow.factory_name}: {formatQty(storageRow.qty, unit)} in storage
                {machine ? (
                  <>
                    <br />
                    {machine.machine_name}: {formatQty(machine.qty, unit)}
                  </>
                ) : null}
              </p>
            ) : (
              <p>No on-hand snapshot for this sample.</p>
            )
          }
        />
        <ItemsTourOverviewCard
          icon={ShoppingCart}
          title="Purchasing"
          body={
            supplier ? (
              <p>
                {supplier.account_name} · {formatMoney(supplier.total_spend)} ({formatQty(supplier.total_qty, unit)})
              </p>
            ) : (
              <p>Open the Purchasing tab for supplier history.</p>
            )
          }
        />
        <ItemsTourOverviewCard
          icon={ArrowLeftRight}
          title="Activity"
          body={
            showActivity && activity ? (
              <p>
                Latest: {activity.order_number ?? activity.transaction_type} · {formatQty(activity.quantity, unit)}
              </p>
            ) : (
              <p>No recent movements yet.</p>
            )
          }
        />
      </div>
    </div>
  );
}