import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import {
  EmphasisTabPanel,
  EmphasisTabsList,
  EmphasisTabsProvider,
  EmphasisTabsTrigger,
} from '@/components/newcomponents/customui/EmphasisTabSwitcher';
import { TransformingAddRow } from '@/components/newcomponents/customui/TransformingAddRow';
import { PRODUCTION_TOUR_STORY, tourItemLabel } from '@/features/helpGuides/productionTourStory';
import { cn } from '@/lib/utils';

export interface ProductionTourMaterialsPanelProps {
  stepName: string;
  stepUnassigned?: boolean;
  inputVisible: boolean;
  outputVisible: boolean;
  onOpenItemPicker: () => void;
  className?: string;
}

const ProductionTourMaterialsPanel: React.FC<ProductionTourMaterialsPanelProps> = ({
  stepName,
  stepUnassigned = false,
  inputVisible,
  outputVisible,
  onOpenItemPicker,
  className,
}) => {
  const { t } = useTranslation('production');
  const [tab, setTab] = useState<'input' | 'output'>('input');
  const inputName = tourItemLabel(t('helpGuideProduction.sampleInput'), PRODUCTION_TOUR_STORY.inputUnit);
  const outputName = tourItemLabel(t('helpGuideProduction.sampleOutput'), PRODUCTION_TOUR_STORY.outputUnit);
  const inputCount = inputVisible ? 1 : 0;
  const outputCount = outputVisible ? 1 : 0;

  useEffect(() => {
    if (!inputVisible) setTab('input');
  }, [inputVisible]);

  return (
    <div className={cn('min-h-0', className)}>
      <StepStageChip stepName={stepName} stepUnassigned={stepUnassigned} />
      <EmphasisTabsProvider value={tab}>
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'input' | 'output')}>
          <EmphasisTabsList className="mb-3">
            <EmphasisTabsTrigger value="input">Input ({inputCount})</EmphasisTabsTrigger>
            <EmphasisTabsTrigger value="output">Output ({outputCount})</EmphasisTabsTrigger>
          </EmphasisTabsList>
          <EmphasisTabPanel panelKey={tab}>
            {tab === 'input' ? (
              inputVisible ? (
                <MaterialRow
                  dataHelpTour="production.tour-material-input-row"
                  name={inputName}
                  role="input"
                  qty={PRODUCTION_TOUR_STORY.inputQty}
                />
              ) : (
                <div data-help-tour="production.tour-recipe-add-input">
                  <TransformingAddRow
                    expanded={false}
                    triggerLabel={t('helpGuideProduction.tourAddItem')}
                    onExpand={onOpenItemPicker}
                  >
                    <span className="sr-only">{t('helpGuideProduction.tourAddItem')}</span>
                  </TransformingAddRow>
                </div>
              )
            ) : outputVisible ? (
              <MaterialRow
                dataHelpTour="production.tour-material-output-row"
                name={outputName}
                role="output"
                qty={PRODUCTION_TOUR_STORY.outputQty}
              />
            ) : (
              <p className="text-sm text-muted-foreground">{t('helpGuideProduction.outputAfterRecipe')}</p>
            )}
          </EmphasisTabPanel>
        </Tabs>
      </EmphasisTabsProvider>
    </div>
  );
};

function StepStageChip({ stepName, stepUnassigned }: { stepName: string; stepUnassigned: boolean }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <span
        className={cn(
          'inline-flex max-w-[14rem] min-w-0 shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm font-medium text-foreground',
          'border-brand-primary/50 bg-brand-primary/10',
          stepUnassigned && 'border-dashed',
        )}
      >
        <span className="block min-w-0 truncate">{stepName}</span>
      </span>
    </div>
  );
}

function MaterialRow({
  name,
  role,
  qty,
  dataHelpTour,
}: {
  name: string;
  role: string;
  qty: string;
  dataHelpTour?: string;
}) {
  return (
    <ul className="space-y-2" data-help-tour={dataHelpTour}>
      <li className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2 text-sm">
        <div className="min-w-0 flex-1 truncate">
          {name} <span className="text-muted-foreground">({role})</span>
        </div>
        <Input
          readOnly
          className="h-8 w-[4.5rem] shrink-0 self-end px-1.5 tabular-nums bg-muted/50 sm:self-auto"
          value={qty}
          aria-label={`Quantity for ${role}`}
        />
      </li>
    </ul>
  );
}

export default ProductionTourMaterialsPanel;