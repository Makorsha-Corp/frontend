import React, { useMemo } from 'react';
import { Tabs } from '@/components/ui/tabs';
import {
  EmphasisTabPanel,
  EmphasisTabsList,
  EmphasisTabsProvider,
  EmphasisTabsTrigger,
} from '@/components/newcomponents/customui/EmphasisTabSwitcher';
import type { ItemSummary } from '@/types/itemSummary';
import type { ItemDetailsSectionId } from '@/components/newcomponents/customui/item-details/itemDetailsTypes';
import { hasBomUsage, hasOnHandData } from '@/components/newcomponents/customui/item-details/itemDetailsShared';
import { PlacementSection } from '@/components/newcomponents/customui/item-details/sections/PlacementSection';
import { ActivitySection } from '@/components/newcomponents/customui/item-details/sections/ActivitySection';
import { ItemsTourOverviewSection } from '@/components/newcomponents/customui/helpGuides/ItemsTourOverviewSection';
import { ItemsTourPurchasingSection } from '@/components/newcomponents/customui/helpGuides/ItemsTourPurchasingSection';

function getVisibleSections(summary: ItemSummary): { id: ItemDetailsSectionId; label: string }[] {
  const sections: { id: ItemDetailsSectionId; label: string }[] = [{ id: 'overview', label: 'Overview' }];
  if (hasOnHandData(summary) || hasBomUsage(summary)) {
    sections.push({ id: 'placement', label: 'Placement' });
  }
  sections.push({ id: 'purchasing', label: 'Purchasing' });
  if (summary.recent_activity.length > 0) {
    sections.push({ id: 'activity', label: 'Activity' });
  }
  return sections;
}

interface ItemsTourItemDetailsTabsProps {
  summary: ItemSummary;
  unit: string;
  itemId: number;
  activeTab: ItemDetailsSectionId;
  onTabChange: (tab: ItemDetailsSectionId) => void;
}

const ItemsTourItemDetailsTabs: React.FC<ItemsTourItemDetailsTabsProps> = ({
  summary,
  unit,
  itemId,
  activeTab,
  onTabChange,
}) => {
  const sections = useMemo(() => getVisibleSections(summary), [summary]);
  const tabValue = sections.some((s) => s.id === activeTab) ? activeTab : (sections[0]?.id ?? 'overview');
  const showPlacement = sections.some((s) => s.id === 'placement');
  const showActivity = sections.some((s) => s.id === 'activity');

  return (
    <EmphasisTabsProvider value={tabValue}>
      <Tabs value={tabValue} onValueChange={(v) => onTabChange(v as ItemDetailsSectionId)} className="flex min-h-full flex-col">
        <EmphasisTabsList className="mb-4 shrink-0">
          {sections.map((section) => (
            <EmphasisTabsTrigger
              key={section.id}
              value={section.id}
              data-help-tour={`items.tour-detail-tab-${section.id}`}
            >
              {section.label}
            </EmphasisTabsTrigger>
          ))}
        </EmphasisTabsList>
        <EmphasisTabPanel panelKey={tabValue} className="mt-0 flex min-h-0 flex-1 flex-col overflow-y-auto">
          {tabValue === 'overview' ? (
            <ItemsTourOverviewSection
              summary={summary}
              unit={unit}
              showPlacement={showPlacement}
              showActivity={showActivity}
            />
          ) : null}
          {tabValue === 'placement' && showPlacement ? (
            <div data-help-tour="items.tour-detail-placement">
              <PlacementSection summary={summary} unit={unit} itemId={itemId} onNavigate={() => {}} />
            </div>
          ) : null}
          {tabValue === 'purchasing' ? (
            <ItemsTourPurchasingSection summary={summary} unit={unit} />
          ) : null}
          {tabValue === 'activity' && showActivity ? (
            <div data-help-tour="items.tour-detail-activity">
              <ActivitySection summary={summary} itemId={itemId} onNavigate={() => {}} />
            </div>
          ) : null}
        </EmphasisTabPanel>
      </Tabs>
    </EmphasisTabsProvider>
  );
};

export default ItemsTourItemDetailsTabs;