import React, { useMemo } from 'react';
import WorkOrderSheetTable from '@/components/newcomponents/customui/orders/WorkOrderSheetTable';
import { buildWorkTourSheetSampleRow } from '@/features/helpGuides/workTourSheetSampleRow';
import { WORK_TOUR_ORDER_ID } from '@/features/helpGuides/workTourSnapshotModel';
import type { WorkspaceMember } from '@/types/workspace';

export interface WorkOrderTourSampleListProps {
  assignedTo?: string | null;
  currentUserId?: number | null;
  members?: WorkspaceMember[];
  onSelect: () => void;
}

/** Tour-only work orders list chrome — mirrors sheet table, no API data. */
const WorkOrderTourSampleList: React.FC<WorkOrderTourSampleListProps> = ({
  assignedTo,
  currentUserId = null,
  members = [],
  onSelect,
}) => {
  const rows = useMemo(() => [buildWorkTourSheetSampleRow(assignedTo)], [assignedTo]);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden p-2">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm">
        <p className="border-b border-border/60 px-4 py-2 text-xs text-muted-foreground">
          Tour preview — sample row only; not saved to your sheet.
        </p>
        <div className="min-h-0 flex-1 overflow-auto">
          <WorkOrderSheetTable
            embed
            rows={rows}
            showStartDateColumn
            hideStartDateLabel={false}
            currentUserId={currentUserId}
            members={members}
            helpTourSampleRowWorkOrderId={WORK_TOUR_ORDER_ID}
            onRowClick={() => onSelect()}
          />
        </div>
      </div>
    </div>
  );
};

export default WorkOrderTourSampleList;