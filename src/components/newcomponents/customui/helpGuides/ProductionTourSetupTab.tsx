import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ProductionTourLineDetailDialog from '@/components/newcomponents/customui/helpGuides/ProductionTourLineDetailDialog';
import ProductionTourLineDialog from '@/components/newcomponents/customui/helpGuides/ProductionTourLineDialog';
import ProductionTourMachinePickerDialog from '@/components/newcomponents/customui/helpGuides/ProductionTourMachinePickerDialog';
import ProductionTourRecipeDialog from '@/components/newcomponents/customui/helpGuides/ProductionTourRecipeDialog';
import ProductionTourItemPickerDialog from '@/components/newcomponents/customui/helpGuides/ProductionTourItemPickerDialog';
import ProductionTourRecipeSample from '@/components/newcomponents/customui/helpGuides/ProductionTourRecipeSample';
import {
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DIALOG_OPENED_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_OPENED_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DIALOG_OPENED_EVENT,
} from '@/features/helpGuides/helpGuideSession';
import { cn } from '@/lib/utils';
import { ChevronDown, Plus } from 'lucide-react';

export interface ProductionTourSetupTabProps {
  lineCreated: boolean;
  recipeCreated: boolean;
  materialsInputAdded: boolean;
  materialsOutputAdded: boolean;
  lineDialogOpen: boolean;
  lineMachinePickerOpen: boolean;
  lineMachineAdded: boolean;
  lineDetailOpen: boolean;
  lineDetailTab: 'overview' | 'setup';
  recipeDialogOpen: boolean;
  onOpenLineDialog: () => void;
  onOpenLineMachinePicker: () => void;
  onConfirmLineMachinePick: () => void;
  onLineMachinePickerOpenChange: (open: boolean) => void;
  onOpenLineDetail: () => void;
  onLineDetailOpenChange: (open: boolean) => void;
  onLineDetailTabChange: (tab: 'overview' | 'setup') => void;
  onOpenRecipeDialog: () => void;
  onLineDialogOpenChange: (open: boolean) => void;
  onRecipeDialogOpenChange: (open: boolean) => void;
  onConfirmLine: () => void;
  onConfirmRecipe: () => void;
  itemPickerOpen: boolean;
  onOpenItemPicker: () => void;
  onItemPickerOpenChange: (open: boolean) => void;
  onConfirmItemPick: () => void;
}

const ProductionTourSetupTab: React.FC<ProductionTourSetupTabProps> = ({
  lineCreated,
  recipeCreated,
  materialsInputAdded,
  materialsOutputAdded,
  lineDialogOpen,
  lineMachinePickerOpen,
  lineMachineAdded,
  lineDetailOpen,
  lineDetailTab,
  recipeDialogOpen,
  onOpenLineDialog,
  onOpenLineMachinePicker,
  onConfirmLineMachinePick,
  onLineMachinePickerOpenChange,
  onOpenLineDetail,
  onLineDetailOpenChange,
  onLineDetailTabChange,
  onOpenRecipeDialog,
  onLineDialogOpenChange,
  onRecipeDialogOpenChange,
  onConfirmLine,
  onConfirmRecipe,
  itemPickerOpen,
  onOpenItemPicker,
  onItemPickerOpenChange,
  onConfirmItemPick,
}) => {
  const { t } = useTranslation('production');
  const [linesExpanded, setLinesExpanded] = useState(true);
  const toggleLinesExpanded = () => setLinesExpanded((open) => !open);
  const onLinesHeaderClick = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest('[data-production-line-add]')) return;
    toggleLinesExpanded();
  };
  const onLinesHeaderKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleLinesExpanded();
    }
  };

  const linesCountLabel = useMemo(() => {
    const count = lineCreated ? 2 : 1;
    return count === 1 ? t('linesCount_one', { count }) : t('linesCount_other', { count });
  }, [lineCreated, t]);

  const openLine = () => {
    onOpenLineDialog();
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_DIALOG_OPENED_EVENT));
  };

  const openRecipe = () => {
    onOpenRecipeDialog();
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DIALOG_OPENED_EVENT));
  };

  const openLineDetailFromCard = () => {
    onOpenLineDetail();
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_OPENED_EVENT));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-6">
      <Card className="shrink-0 border-border" data-help-tour="production.tour-lines">
        <CardContent className="p-0">
          <div
            role="button"
            tabIndex={0}
            aria-expanded={linesExpanded}
            className={cn(
              'flex w-full shrink-0 cursor-pointer items-center justify-between gap-3 px-4 py-2 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              linesExpanded && 'border-b border-border',
            )}
            onClick={onLinesHeaderClick}
            onKeyDown={onLinesHeaderKeyDown}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="text-sm font-semibold text-foreground">{t('productionLines')}</span>
              <Button
                type="button"
                size="sm"
                id="prod-tour-add-line-btn"
                data-help-tour="production.tour-add-line-btn"
                data-production-line-add
                className="h-8 w-8 shrink-0 bg-brand-primary p-0 text-primary-foreground hover:bg-brand-primary-hover"
                title={t('addProductionLine')}
                aria-label={t('addProductionLine')}
                onClick={(event) => {
                  event.stopPropagation();
                  openLine();
                }}
                disabled={lineCreated}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {linesCountLabel ? (
                <span className="text-xs text-muted-foreground tabular-nums">{linesCountLabel}</span>
              ) : null}
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                  linesExpanded && 'rotate-180',
                )}
              />
            </div>
          </div>
          {linesExpanded ? (
            <div className="max-h-[min(240px,32vh)] overflow-y-auto p-3">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                <button
                  type="button"
                  id="prod-tour-line-card-primary"
                  data-help-tour="production.tour-line-card-primary"
                  className="rounded-md border border-border bg-background px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={openLineDetailFromCard}
                >
                  <span className="block truncate">{t('helpGuideProduction.sampleLineName')}</span>
                  <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                    {t('helpGuideProduction.sampleMachineName')}
                  </span>
                </button>
                {lineCreated ? (
                  <div className="rounded-md border border-border bg-background px-3 py-2.5 text-left text-sm font-medium">
                    <span className="block truncate">{t('helpGuideProduction.sampleLineName2')}</span>
                    <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                      {t('helpGuideProduction.sampleMachineName2')}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <ProductionTourRecipeSample
        recipeCreated={recipeCreated}
        onAddRecipe={openRecipe}
        materialsInputAdded={materialsInputAdded}
        materialsOutputAdded={materialsOutputAdded}
        onOpenItemPicker={onOpenItemPicker}
      />

      <ProductionTourItemPickerDialog
        open={itemPickerOpen}
        onOpenChange={onItemPickerOpenChange}
        onConfirm={onConfirmItemPick}
      />
      <ProductionTourLineDetailDialog
        open={lineDetailOpen}
        tab={lineDetailTab}
        onTabChange={onLineDetailTabChange}
        onOpenChange={onLineDetailOpenChange}
      />
      <ProductionTourMachinePickerDialog
        open={lineMachinePickerOpen}
        onOpenChange={onLineMachinePickerOpenChange}
        onConfirm={onConfirmLineMachinePick}
      />
      <ProductionTourLineDialog
        open={lineDialogOpen}
        lineMachineAdded={lineMachineAdded}
        onOpenChange={onLineDialogOpenChange}
        onOpenMachinePicker={onOpenLineMachinePicker}
        onConfirm={onConfirmLine}
      />
      <ProductionTourRecipeDialog
        open={recipeDialogOpen}
        onOpenChange={onRecipeDialogOpenChange}
        onConfirm={onConfirmRecipe}
      />
    </div>
  );
};

export default ProductionTourSetupTab;