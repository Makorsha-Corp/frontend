import React, { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FlaskConical, Plus } from 'lucide-react';
import { AppShellHeaderCompactList } from '@/components/newcomponents/customui/AppShellHeaderCompactList';
import { EmphasisTabsProvider } from '@/components/newcomponents/customui/EmphasisTabSwitcher';
import HelpGuidePageReplayButton from '@/components/newcomponents/customui/helpGuides/HelpGuidePageReplayButton';
import ProductionTourBatchDetail from '@/components/newcomponents/customui/helpGuides/ProductionTourBatchDetail';
import ProductionTourBatchRowSample from '@/components/newcomponents/customui/helpGuides/ProductionTourBatchRowSample';
import ProductionTourNewBatchDialog from '@/components/newcomponents/customui/helpGuides/ProductionTourNewBatchDialog';
import ProductionTourOverviewSample from '@/components/newcomponents/customui/helpGuides/ProductionTourOverviewSample';
import ProductionTourSetupTab from '@/components/newcomponents/customui/helpGuides/ProductionTourSetupTab';
import {
  ProductionPageHeaderTabList,
  type ProductionPageTab,
} from '@/components/newcomponents/customui/production/ProductionPageHeaderTabs';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import {
  HELP_GUIDE_OPEN_SAMPLE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_BATCH_DIALOG_OPENED_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_BATCH_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DONE_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_BATCH_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER_DIALOG_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_DONE_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_RECIPE_DIALOG_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_SETUP_TAB_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_DONE_EVENT,
  HELP_GUIDE_TOUR_PRODUCTION_SAMPLE_ROW_CLICK_EVENT,
} from '@/features/helpGuides/helpGuideSession';
import {
  useProductionTourSnapshot,
  type ProductionTourAction,
} from '@/features/helpGuides/productionTourSnapshot';
import { cn } from '@/lib/utils';

/** Full production tour surface. Replaces the live page so production queries never run. */
const ProductionTourShell: React.FC = () => {
  const { t } = useTranslation('production');
  const {
    state,
    seed,
    selectBatch,
    deselectBatch,
    setView,
    openLineDialog,
    openLineMachinePicker,
    confirmLineMachinePick,
    openLineDetail,
    closeLineDetail,
    setLineDetailTab,
    openRecipeDialog,
    openBatchDialog,
    openItemPicker,
    closeDialogs,
    applyTourAction,
  } = useProductionTourSnapshot();
  const activeTab: ProductionPageTab = state.view;

  useEffect(() => {
    if (!state.active) seed();
  }, [seed, state.active]);

  const confirmLine = useCallback(() => {
    applyTourAction('confirm_line');
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_DONE_EVENT));
  }, [applyTourAction]);

  const confirmRecipe = useCallback(() => {
    applyTourAction('confirm_recipe');
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DONE_EVENT));
  }, [applyTourAction]);

  const confirmBatch = useCallback(() => {
    applyTourAction('confirm_batch');
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_BATCH_DONE_EVENT));
  }, [applyTourAction]);

  const confirmItemPick = useCallback(() => {
    applyTourAction('confirm_material_pick');
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_DONE_EVENT));
  }, [applyTourAction]);

  const handleLineMachinePickConfirm = useCallback(() => {
    confirmLineMachinePick();
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_DONE_EVENT));
  }, [confirmLineMachinePick]);

  useEffect(() => {
    const onOpenLineDialogFromTour = () => openLineDialog();
    const onOpenLineDetailFromTour = () => openLineDetail();
    const onOpenRecipeDialogFromTour = () => openRecipeDialog();
    const onOpenBatchDialogFromTour = () => openBatchDialog();
    const onOpenItemPickerFromTour = () => openItemPicker();
    const onOpenLineMachinePickerFromTour = () => openLineMachinePicker();

    window.addEventListener(HELP_GUIDE_OPEN_PRODUCTION_LINE_DIALOG_EVENT, onOpenLineDialogFromTour);
    window.addEventListener(
      HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL_DIALOG_EVENT,
      onOpenLineDetailFromTour,
    );
    window.addEventListener(HELP_GUIDE_OPEN_PRODUCTION_RECIPE_DIALOG_EVENT, onOpenRecipeDialogFromTour);
    window.addEventListener(HELP_GUIDE_OPEN_PRODUCTION_BATCH_DIALOG_EVENT, onOpenBatchDialogFromTour);
    window.addEventListener(HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER_DIALOG_EVENT, onOpenItemPickerFromTour);
    window.addEventListener(
      HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER_DIALOG_EVENT,
      onOpenLineMachinePickerFromTour,
    );

    return () => {
      window.removeEventListener(HELP_GUIDE_OPEN_PRODUCTION_LINE_DIALOG_EVENT, onOpenLineDialogFromTour);
      window.removeEventListener(
        HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL_DIALOG_EVENT,
        onOpenLineDetailFromTour,
      );
      window.removeEventListener(HELP_GUIDE_OPEN_PRODUCTION_RECIPE_DIALOG_EVENT, onOpenRecipeDialogFromTour);
      window.removeEventListener(HELP_GUIDE_OPEN_PRODUCTION_BATCH_DIALOG_EVENT, onOpenBatchDialogFromTour);
      window.removeEventListener(HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER_DIALOG_EVENT, onOpenItemPickerFromTour);
      window.removeEventListener(
        HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER_DIALOG_EVENT,
        onOpenLineMachinePickerFromTour,
      );
    };
  }, [openLineDialog, openLineDetail, openLineMachinePicker, openRecipeDialog, openBatchDialog, openItemPicker]);

  useEffect(() => {
    const onOpenSample = () => selectBatch();
    const onAction = (event: Event) => {
      const action = (event as CustomEvent<ProductionTourAction>).detail;
      applyTourAction(action);
      if (action === 'start' || action === 'finish') {
        window.dispatchEvent(
          new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_ACTION_DONE_EVENT, { detail: action }),
        );
      }
    };
    const onLineConfirm = () => confirmLine();
    const onRecipeConfirm = () => confirmRecipe();
    const onBatchConfirm = () => confirmBatch();
    const onItemPickConfirm = () => confirmItemPick();
    const onLineMachinePickConfirm = () => handleLineMachinePickConfirm();
    const onLineDetailSetupTab = () => setLineDetailTab('setup');
    const onLineDetailClose = () => {
      closeLineDetail();
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_DONE_EVENT));
    };

    window.addEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpenSample);
    window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT, onAction);
    window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM_EVENT, onLineConfirm);
    window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM_EVENT, onRecipeConfirm);
    window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM_EVENT, onBatchConfirm);
    window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM_EVENT, onItemPickConfirm);
    window.addEventListener(
      HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM_EVENT,
      onLineMachinePickConfirm,
    );
    window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_SETUP_TAB_EVENT, onLineDetailSetupTab);
    window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_EVENT, onLineDetailClose);
    return () => {
      window.removeEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpenSample);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT, onAction);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM_EVENT, onLineConfirm);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM_EVENT, onRecipeConfirm);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM_EVENT, onBatchConfirm);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM_EVENT, onItemPickConfirm);
      window.removeEventListener(
        HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM_EVENT,
        onLineMachinePickConfirm,
      );
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_SETUP_TAB_EVENT, onLineDetailSetupTab);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_EVENT, onLineDetailClose);
    };
  }, [
    applyTourAction,
    closeLineDetail,
    confirmBatch,
    confirmItemPick,
    confirmLine,
    confirmRecipe,
    handleLineMachinePickConfirm,
    selectBatch,
    setLineDetailTab,
  ]);

  const openSample = () => {
    if (!state.batchCreated) return;
    selectBatch();
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_PRODUCTION_SAMPLE_ROW_CLICK_EVENT));
  };

  const openBatch = () => {
    openBatchDialog();
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_BATCH_DIALOG_OPENED_EVENT));
  };

  const runAction = (action: Extract<ProductionTourAction, 'start' | 'finish'>) => {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT, { detail: action }));
  };

  const batchCount = state.batchCreated ? 1 : 0;

  return (
    <EmphasisTabsProvider value={activeTab} layoutId="production-page-tabs">
      <Tabs
        value={activeTab}
        onValueChange={(v) => setView(v as ProductionPageTab)}
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
      >
        <AppShellHeaderCompactList
          sticky
          icon={FlaskConical}
          title={t('title')}
          headerNav={
            <div data-help-tour="production.tour-tabs">
              <ProductionPageHeaderTabList />
            </div>
          }
          headerNavMobile={
            <div data-help-tour="production.tour-tabs">
              <ProductionPageHeaderTabList compact />
            </div>
          }
          leftExtras={
            <span className="rounded-md border border-border bg-background px-3 py-1.5 text-sm text-card-foreground">
              {t('helpGuideProduction.sampleFactory')}
            </span>
          }
          desktopActions={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <HelpGuidePageReplayButton tourId={HELP_GUIDE_TOUR_ID.production} />
            </div>
          }
          mobileActions={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <HelpGuidePageReplayButton tourId={HELP_GUIDE_TOUR_ID.production} compact />
            </div>
          }
        />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <TabsContent
            value="overview"
            className="mt-0 min-h-0 flex-1 overflow-y-auto p-6 data-[state=inactive]:hidden"
          >
            <ProductionTourOverviewSample />
          </TabsContent>

          <TabsContent
            value="setup"
            className="mt-0 flex min-h-0 flex-1 flex-col overflow-hidden p-0 data-[state=inactive]:hidden"
          >
            <ProductionTourSetupTab
              lineCreated={state.lineCreated}
              recipeCreated={state.recipeCreated}
              materialsInputAdded={state.materialsInputAdded}
              materialsOutputAdded={state.materialsOutputAdded}
              lineDialogOpen={state.lineDialogOpen}
              lineMachinePickerOpen={state.lineMachinePickerOpen}
              lineMachineAdded={state.lineMachineAdded}
              lineDetailOpen={state.lineDetailOpen}
              lineDetailTab={state.lineDetailTab}
              recipeDialogOpen={state.recipeDialogOpen}
              onOpenLineDialog={openLineDialog}
              onOpenLineMachinePicker={openLineMachinePicker}
              onConfirmLineMachinePick={handleLineMachinePickConfirm}
              onLineMachinePickerOpenChange={(open) => {
                if (!open) closeDialogs();
              }}
              onOpenLineDetail={openLineDetail}
              onOpenRecipeDialog={openRecipeDialog}
              onLineDetailOpenChange={(open) => {
                if (!open) closeLineDetail();
              }}
              onLineDetailTabChange={setLineDetailTab}
              onLineDialogOpenChange={(open) => {
                if (!open) closeDialogs();
              }}
              onRecipeDialogOpenChange={(open) => {
                if (!open) closeDialogs();
              }}
              onConfirmLine={confirmLine}
              onConfirmRecipe={confirmRecipe}
              itemPickerOpen={state.itemPickerOpen}
              onOpenItemPicker={openItemPicker}
              onItemPickerOpenChange={(open) => {
                if (!open) closeDialogs();
              }}
              onConfirmItemPick={confirmItemPick}
            />
          </TabsContent>

          <TabsContent
            value="batches"
            className="mt-0 flex min-h-0 flex-1 flex-col overflow-hidden data-[state=inactive]:hidden"
          >
            <div className="flex min-h-0 flex-1 overflow-hidden">
              <div
                className={cn(
                  'flex h-full min-h-0 w-full shrink-0 flex-col border-r border-border bg-card lg:w-[360px]',
                  state.selected && 'max-lg:hidden',
                )}
              >
                <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                  <h2 className="min-w-0 truncate text-base font-semibold text-card-foreground">
                    {t('batches')}
                    <span className="ml-1.5 font-normal text-muted-foreground">({batchCount})</span>
                  </h2>
                  <Button
                    type="button"
                    size="sm"
                    id="prod-tour-new-batch"
                    className="shrink-0 bg-brand-primary hover:bg-brand-primary-hover"
                    onClick={openBatch}
                    disabled={!state.recipeCreated || state.batchCreated}
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    {t('newBatch')}
                  </Button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  {!state.batchCreated ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 px-4 text-center text-sm text-muted-foreground">
                      <p>{t('noBatchesMatch')}</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      <ProductionTourBatchRowSample
                        status={state.status}
                        selected={state.selected}
                        onSelect={openSample}
                      />
                    </div>
                  )}
                </div>
              </div>
              <div
                className={cn(
                  'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
                  !state.selected && 'max-lg:hidden',
                )}
              >
                {state.selected ? (
                  <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="space-y-6 px-4 pb-6 pt-4 lg:px-6">
                      <ProductionTourBatchDetail
                        status={state.status}
                        activity={state.activity}
                        onClose={deselectBatch}
                        onStart={() => runAction('start')}
                        onFinish={() => runAction('finish')}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-muted-foreground">
                    Select a batch to view details
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>

      <ProductionTourNewBatchDialog
        open={state.batchDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onConfirm={confirmBatch}
      />
    </EmphasisTabsProvider>
  );
};

export default ProductionTourShell;