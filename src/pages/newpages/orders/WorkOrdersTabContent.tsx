import React from 'react';
import WorkOrdersUnifiedView from '@/pages/newpages/orders/WorkOrdersUnifiedView';
import { WorkTourSnapshotProvider } from '@/features/helpGuides/workTourSnapshot';

export interface WorkOrdersTabContentProps {
  sheetMachineId?: number | null;
  activeTab: 'machines' | 'workOrders';
  onTabChange: (tab: 'machines' | 'workOrders') => void;
}

const WorkOrdersTabContent: React.FC<WorkOrdersTabContentProps> = ({
  sheetMachineId,
  activeTab,
  onTabChange,
}) => (
  <WorkTourSnapshotProvider>
    <WorkOrdersUnifiedView
      defaultMachineId={sheetMachineId ?? undefined}
      activeTab={activeTab}
      onTabChange={onTabChange}
    />
  </WorkTourSnapshotProvider>
);

export default WorkOrdersTabContent;
