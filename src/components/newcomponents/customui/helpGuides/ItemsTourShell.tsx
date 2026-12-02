import React, { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Package2, Plus } from 'lucide-react';
import { AppShellHeaderCompactList } from '@/components/newcomponents/customui/AppShellHeaderCompactList';
import { Button } from '@/components/ui/button';
import HelpGuidePageReplayButton from '@/components/newcomponents/customui/helpGuides/HelpGuidePageReplayButton';
import ItemsOverviewPanel from '@/components/newcomponents/customui/items/ItemsOverviewPanel';
import ItemsTourAddItemDialog from '@/components/newcomponents/customui/helpGuides/ItemsTourAddItemDialog';
import ItemsTourItemDetailsDialog from '@/components/newcomponents/customui/helpGuides/ItemsTourItemDetailsDialog';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import {
  HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM_EVENT,
  HELP_GUIDE_ITEMS_TOUR_CREATE_DONE_EVENT,
  HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY_EVENT,
  HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT_EVENT,
  HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING_EVENT,
  HELP_GUIDE_OPEN_CREATE_ITEM_DIALOG_EVENT,
  HELP_GUIDE_OPEN_SAMPLE_EVENT,
  HELP_GUIDE_SAMPLE_ROW_ATTR,
  HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT,
} from '@/features/helpGuides/helpGuideSession';
import {
  ITEMS_TOUR_CREATED_ITEM_ID,
  itemsTourCreatedItem,
} from '@/features/helpGuides/itemsTourSnapshotModel';
import { ITEMS_TOUR_SEED_CATALOG_ITEM } from '@/features/helpGuides/itemsTourStory';
import { useItemsTourSnapshot } from '@/features/helpGuides/itemsTourSnapshot';
import type { Item } from '@/types/item';

const ItemsTourShell: React.FC = () => {
  const { t } = useTranslation('items');
  const {
    state,
    seed,
    openAddDialog,
    confirmCreate,
    openDetail,
    setDetailTab,
  } = useItemsTourSnapshot();

  useEffect(() => {
    if (!state.active) seed();
  }, [seed, state.active]);

  const catalogItems = useMemo((): Item[] => {
    const rows: Item[] = [ITEMS_TOUR_SEED_CATALOG_ITEM];
    if (state.itemCreated) {
      rows.push(itemsTourCreatedItem());
    }
    return rows;
  }, [state.itemCreated]);

  const handleConfirmCreate = useCallback(() => {
    confirmCreate();
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_ITEMS_TOUR_CREATE_DONE_EVENT));
  }, [confirmCreate]);

  const handleViewCreated = useCallback(
    (item: Item) => {
      if (item.id !== ITEMS_TOUR_CREATED_ITEM_ID) return;
      openDetail();
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT));
    },
    [openDetail],
  );

  useEffect(() => {
    const onOpenAdd = () => openAddDialog();
    const onOpenSample = () => {
      openDetail();
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT));
    };
    const onCreateConfirm = () => handleConfirmCreate();
    const onTabPlacement = () => setDetailTab('placement');
    const onTabPurchasing = () => setDetailTab('purchasing');
    const onTabActivity = () => setDetailTab('activity');

    window.addEventListener(HELP_GUIDE_OPEN_CREATE_ITEM_DIALOG_EVENT, onOpenAdd);
    window.addEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpenSample);
    window.addEventListener(HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM_EVENT, onCreateConfirm);
    window.addEventListener(HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT_EVENT, onTabPlacement);
    window.addEventListener(HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING_EVENT, onTabPurchasing);
    window.addEventListener(HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY_EVENT, onTabActivity);

    return () => {
      window.removeEventListener(HELP_GUIDE_OPEN_CREATE_ITEM_DIALOG_EVENT, onOpenAdd);
      window.removeEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpenSample);
      window.removeEventListener(HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM_EVENT, onCreateConfirm);
      window.removeEventListener(HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT_EVENT, onTabPlacement);
      window.removeEventListener(HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING_EVENT, onTabPurchasing);
      window.removeEventListener(HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY_EVENT, onTabActivity);
    };
  }, [handleConfirmCreate, openAddDialog, openDetail, setDetailTab]);

  const createdItem = state.itemCreated ? itemsTourCreatedItem() : null;

  return (
    <>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AppShellHeaderCompactList
          icon={Package2}
          title={t('catalogTitle')}
          searchInput=""
          onSearchInputChange={() => {}}
          searchPlaceholder={t('searchPlaceholder')}
          searchAriaLabel={t('searchAriaLabel')}
          desktopActions={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <HelpGuidePageReplayButton tourId={HELP_GUIDE_TOUR_ID.items} />
              <Button
                type="button"
                size="sm"
                className="h-9"
                data-help-tour="items.tour-add-btn"
                onClick={() => openAddDialog()}
              >
                <Plus className="mr-2 h-4 w-4" />
                {t('addItemButton')}
              </Button>
            </div>
          }
          mobileActions={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <HelpGuidePageReplayButton tourId={HELP_GUIDE_TOUR_ID.items} compact />
              <Button
                type="button"
                size="icon"
                className="h-9 w-9"
                aria-label={t('addItemAria')}
                data-help-tour="items.tour-add-btn"
                onClick={() => openAddDialog()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          }
        />
        <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
          <ItemsOverviewPanel
            items={catalogItems}
            onView={(item) => {
              if (item.id === ITEMS_TOUR_CREATED_ITEM_ID) handleViewCreated(item);
            }}
            onEdit={() => {}}
            onDelete={() => {}}
            tourHighlightItemId={ITEMS_TOUR_CREATED_ITEM_ID}
            getRowDomProps={(item) =>
              item.id === ITEMS_TOUR_CREATED_ITEM_ID
                ? ({
                    'data-help-tour': HELP_GUIDE_SAMPLE_ROW_ATTR,
                  } as React.HTMLAttributes<HTMLTableRowElement>)
                : {}
            }
          />
        </div>
      </div>

      <ItemsTourAddItemDialog
        open={state.addDialogOpen}
        onOpenChange={() => {}}
        onConfirm={handleConfirmCreate}
      />

      {createdItem ? (
        <ItemsTourItemDetailsDialog
          open={state.detailDialogOpen}
          onOpenChange={() => {}}
          item={createdItem}
          activeTab={state.detailTab}
          onTabChange={setDetailTab}
        />
      ) : null}
    </>
  );
};

export default ItemsTourShell;