import { Badge } from '@/components/ui/badge';
import type { ItemSummary } from '@/types/itemSummary';
import { formatMoney, formatOrderDate, formatQty } from '@/components/newcomponents/customui/item-details/itemDetailsFormatters';
import {
  placementTableBodyRow,
  placementTableHeadCell,
  placementTableHeadRow,
  placementTableShell,
} from '@/components/newcomponents/customui/item-details/itemDetailsStyles';
import { SupplierHighlightCard } from '@/components/newcomponents/customui/item-details/itemDetailsShared';

interface ItemsTourPurchasingSectionProps {
  summary: ItemSummary;
  unit: string;
}

const SAMPLE_PO = {
  number: 'PO-TOUR-001',
  supplier: 'Akbar Spares Ltd',
  date: '2026-01-10',
  qty: 200,
  unitPrice: 45,
  total: 9000,
};

export function ItemsTourPurchasingSection({ summary, unit }: ItemsTourPurchasingSectionProps) {
  const supplier = summary.supplier_stats.period.days_90.suppliers[0];

  return (
    <div className="space-y-4" data-help-tour="items.tour-detail-purchasing">
      {supplier ? (
        <SupplierHighlightCard
          label="Most spend (90 days)"
          row={supplier}
          primary={formatMoney(supplier.total_spend)}
          secondary={`${formatQty(supplier.total_qty, unit)} across ${supplier.order_count} orders`}
          onNavigate={() => {}}
        />
      ) : null}
      <div className={placementTableShell}>
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className={placementTableHeadRow}>
              <th className={placementTableHeadCell}>Order</th>
              <th className={placementTableHeadCell}>Supplier</th>
              <th className={placementTableHeadCell}>Date</th>
              <th className={placementTableHeadCell}>Qty</th>
              <th className={placementTableHeadCell}>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr className={placementTableBodyRow} data-help-tour="items.tour-detail-purchasing-row">
              <td className="px-3 py-2.5 font-medium text-card-foreground">
                <Badge variant="secondary" className="font-mono text-xs">
                  {SAMPLE_PO.number}
                </Badge>
              </td>
              <td className="px-3 py-2.5 text-muted-foreground">{SAMPLE_PO.supplier}</td>
              <td className="px-3 py-2.5 text-muted-foreground">{formatOrderDate(SAMPLE_PO.date)}</td>
              <td className="px-3 py-2.5 tabular-nums">{formatQty(SAMPLE_PO.qty, unit)}</td>
              <td className="px-3 py-2.5 tabular-nums">{formatMoney(SAMPLE_PO.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}