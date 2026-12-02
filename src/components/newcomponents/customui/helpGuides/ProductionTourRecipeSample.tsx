import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ProductionTourMaterialsPanel from '@/components/newcomponents/customui/helpGuides/ProductionTourMaterialsPanel';
import { PRODUCTION_TOUR_STORY } from '@/features/helpGuides/productionTourStory';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';

export interface ProductionTourRecipeSampleProps {
  recipeCreated: boolean;
  onAddRecipe: () => void;
  materialsInputAdded: boolean;
  materialsOutputAdded: boolean;
  onOpenItemPicker: () => void;
}

const ProductionTourRecipeSample: React.FC<ProductionTourRecipeSampleProps> = ({
  recipeCreated,
  onAddRecipe,
  materialsInputAdded,
  materialsOutputAdded,
  onOpenItemPicker,
}) => {
  const { t } = useTranslation('production');
  const line1Name = t('helpGuideProduction.sampleLineName');
  const line2Name = t('helpGuideProduction.sampleLineName2');
  const line1Machine = t('helpGuideProduction.sampleMachineName');
  const line2Machine = t('helpGuideProduction.sampleMachineName2');
  const outputName = t('helpGuideProduction.sampleOutput');

  const recipeSidebar = (
    <div className="flex w-56 shrink-0 flex-col border-r border-border">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t('recipes')}
        </span>
        <Button
          type="button"
          size="sm"
          className="h-8 w-8 shrink-0 bg-brand-primary p-0 text-primary-foreground hover:bg-brand-primary-hover"
          disabled={recipeCreated}
          data-help-tour="production.tour-add-recipe"
          onClick={onAddRecipe}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {recipeCreated ? (
          <button
            type="button"
            className="w-full rounded-md bg-brand-primary/10 px-2 py-1.5 text-left text-sm font-medium"
          >
            <span className="block truncate">{t('helpGuideProduction.sampleRecipe')}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {t('helpGuideProduction.sampleRecipeCode')}
            </span>
          </button>
        ) : (
          <p className="px-1 text-sm text-muted-foreground">{t('noRecipesYet')}</p>
        )}
      </div>
    </div>
  );

  return (
    <Card className="flex min-h-[min(320px,42vh)] flex-1 flex-col overflow-hidden border-border">
      <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {recipeSidebar}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            {!recipeCreated ? (
              <p className="p-4 text-sm text-muted-foreground">{t('addRecipeHint')}</p>
            ) : (
          <div className="grid min-h-0 min-w-0 flex-1 gap-0 overflow-hidden md:grid-cols-2">
            <div
              className="flex min-h-0 flex-col gap-3 overflow-y-auto border-border p-4 md:border-r"
              data-help-tour="production.tour-recipe-steps"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Run defaults
              </p>
              <p className="text-xs text-muted-foreground">
                Default time and output per step. Skip steps when creating a batch.
              </p>
              <ul className="flex flex-col gap-2">
                <RecipeRunDefaultStepRow
                  order={1}
                  stepName={line1Name}
                  lineName={line1Machine}
                  minutes={PRODUCTION_TOUR_STORY.stepDurationMinutes}
                  outputName={outputName}
                  outputQty={PRODUCTION_TOUR_STORY.outputQty}
                  selected
                />
                <RecipeRunDefaultStepRow
                  order={2}
                  stepName={line2Name}
                  lineName={line2Machine}
                  minutes={PRODUCTION_TOUR_STORY.step2DurationMinutes}
                  outputName={outputName}
                  outputQty={PRODUCTION_TOUR_STORY.outputQty}
                />
              </ul>
            </div>
            <div className="min-h-0 overflow-y-auto p-4">
              <ProductionTourMaterialsPanel
                stepName={line1Name}
                inputVisible={materialsInputAdded}
                outputVisible={materialsOutputAdded}
                onOpenItemPicker={onOpenItemPicker}
              />
            </div>
          </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

function RecipeRunDefaultStepRow({
  order,
  stepName,
  lineName,
  minutes,
  outputName,
  outputQty,
  selected = false,
}: {
  order: number;
  stepName: string;
  lineName: string;
  minutes: string;
  outputName: string;
  outputQty: string;
  selected?: boolean;
}) {
  return (
    <li>
      <div
        className={cn(
          'rounded-md border px-3 py-2 text-left',
          selected
            ? 'border-brand-primary/50 bg-brand-primary/5'
            : 'border-border bg-background',
        )}
      >
        <div className="flex min-w-0 items-center gap-2 text-sm font-medium">
          <span className="text-xs text-muted-foreground">{order}</span>
          <span className="min-w-0 truncate">{stepName}</span>
        </div>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
          <div className="grid w-full max-w-[5.75rem] shrink-0 gap-1">
            <Label className="text-xs leading-tight">Minutes</Label>
            <Input readOnly className="h-8 tabular-nums bg-muted/50" value={minutes} />
          </div>
          <div className="grid min-w-0 flex-1 gap-1">
            <span className="text-xs text-muted-foreground">Output</span>
            <div className="flex min-h-8 w-full items-center rounded-md border border-input bg-background px-3 py-1.5 text-sm leading-snug">
              <p className="min-w-0 break-words">
                <span className="font-medium">{outputName}</span>
                <span className="tabular-nums text-muted-foreground">
                  {' '}
                  · {outputQty}
                </span>
              </p>
            </div>
          </div>
        </div>
        <p className="mt-1 truncate text-xs text-muted-foreground">{lineName}</p>
      </div>
    </li>
  );
}

export default ProductionTourRecipeSample;