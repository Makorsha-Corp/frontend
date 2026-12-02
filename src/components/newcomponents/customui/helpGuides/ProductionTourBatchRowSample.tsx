import React from 'react';
import { useTranslation } from 'react-i18next';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { HELP_GUIDE_SAMPLE_ROW_ATTR } from '@/features/helpGuides/helpGuideSession';
import {
  PRODUCTION_TOUR_BATCH_NUMBER,
  type ProductionTourStatus,
} from '@/features/helpGuides/productionTourSnapshotModel';
import { PRODUCTION_TOUR_STORY } from '@/features/helpGuides/productionTourStory';
import {
  tourBatchStatusBadgeClass,
  tourStatusToBatchStatus,
} from '@/features/helpGuides/productionTourUiHelpers';
import { productionBatchRowSelectedClass } from '@/components/newcomponents/customui/production/productionPageUtils';
import { productionStatusLabel } from '@/components/newcomponents/customui/production/productionStatusLabel';
import { cn } from '@/lib/utils';

export interface ProductionTourBatchRowSampleProps {
  status: ProductionTourStatus;
  selected: boolean;
  onSelect: () => void;
}

/** Batch list row markup copied from BatchRow — no stage-items query. */
const ProductionTourBatchRowSample: React.FC<ProductionTourBatchRowSampleProps> = ({
  status,
  selected,
  onSelect,
}) => {
  const { t } = useTranslation('production');
  const batchStatus = tourStatusToBatchStatus(status);
  const outputName = t('helpGuideProduction.sampleOutput');
  const recipeLabel = t('helpGuideProduction.sampleRecipe');
  const factoryName = t('helpGuideProduction.sampleFactory');

  return (
    <div
      role="button"
      tabIndex={0}
      data-help-tour={HELP_GUIDE_SAMPLE_ROW_ATTR}
      className={cn(
        'cursor-pointer px-4 py-3 hover:bg-muted/50',
        selected && productionBatchRowSelectedClass,
      )}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-card-foreground">{PRODUCTION_TOUR_BATCH_NUMBER}</span>
            <span
              className={cn(
                'rounded px-2 py-0.5 text-xs font-semibold capitalize',
                tourBatchStatusBadgeClass(status),
              )}
            >
              {productionStatusLabel(batchStatus, t)}
            </span>
          </div>
          <p className="truncate text-sm text-muted-foreground">
            {recipeLabel}
            <span className="text-muted-foreground/80"> · {factoryName}</span>
          </p>
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="w-fit max-w-full cursor-default truncate text-xs text-muted-foreground tabular-nums">
                  {PRODUCTION_TOUR_STORY.plannedStartDisplay}
                  {' · '}
                  Expected {PRODUCTION_TOUR_STORY.outputQty}
                </p>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="start" className="max-w-sm text-sm">
                {outputName}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
};

export default ProductionTourBatchRowSample;