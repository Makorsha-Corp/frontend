import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ProductionTourBatchPathListStatic from '@/components/newcomponents/customui/helpGuides/ProductionTourBatchPathListStatic';
import ProductionTourBatchStepMaterialsStatic from '@/components/newcomponents/customui/helpGuides/ProductionTourBatchStepMaterialsStatic';
import { PRODUCTION_TOUR_STORY } from '@/features/helpGuides/productionTourStory';
import { cn } from '@/lib/utils';

export interface ProductionTourNewBatchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const ProductionTourNewBatchDialog: React.FC<ProductionTourNewBatchDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  const { t } = useTranslation('production');
  const { t: tc } = useTranslation('common');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex h-[66vh] max-h-[66vh] w-[min(76rem,96vw)] max-w-none flex-col overflow-hidden"
        data-help-tour="production.tour-create-batch"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="shrink-0 pb-2">
          <DialogTitle>{t('newRun')}</DialogTitle>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 gap-4 overflow-hidden md:grid-cols-[22rem_minmax(0,1fr)]">
          <aside className="flex min-h-0 flex-col gap-3 overflow-y-auto border-border pr-1 md:border-r md:pr-4">
            <div
              className="grid grid-cols-3 gap-0.5 rounded-md border border-border/60 bg-muted/30 p-0.5"
              role="group"
              aria-label={t('runModeAria')}
            >
              {(['recipe', 'simple', 'recurring'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled
                  className={cn(
                    'rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
                    mode === 'recipe'
                      ? 'bg-card text-foreground shadow-sm ring-1 ring-border/50'
                      : 'text-muted-foreground',
                  )}
                >
                  {t(mode)}
                </button>
              ))}
            </div>
            <div className="grid gap-1.5">
              <Label>{t('recipeRequired')}</Label>
              <button
                type="button"
                className="flex min-h-9 w-full flex-col justify-center rounded-md border border-input bg-background px-3 py-2 text-left text-sm"
              >
                <span className="line-clamp-2 font-medium leading-snug">
                  {t('helpGuideProduction.sampleRecipe')}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t('helpGuideProduction.sampleRecipeCode')}
                </span>
              </button>
            </div>
            <div className="grid gap-1.5">
              <Label>{t('targetQty')}</Label>
              <Input
                readOnly
                className="h-9 tabular-nums bg-muted/50"
                value={PRODUCTION_TOUR_STORY.outputQty}
              />
            </div>
            <div className="grid gap-1.5">
              <Label>{t('helpGuideProduction.plannedStartLabel')}</Label>
              <Input
                readOnly
                className="h-9 bg-muted/50"
                value={PRODUCTION_TOUR_STORY.plannedStartDisplay}
              />
            </div>
            <div className="grid gap-1.5">
              <Label>{t('notesOptional')}</Label>
              <Input readOnly className="h-9 bg-muted/50" value="" placeholder={t('notes')} />
            </div>
          </aside>
          <div className="min-h-0 overflow-y-auto md:pl-1">
            <div className="space-y-4 pb-2">
              <section data-help-tour="production.tour-batch-path">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('pathForRun')}
                </p>
                <ProductionTourBatchPathListStatic />
              </section>
              <section className="rounded-md border border-border p-3">
                <p className="mb-2 text-sm font-medium">{t('helpGuideProduction.sampleLineName2')}</p>
                <ProductionTourBatchStepMaterialsStatic />
              </section>
            </div>
          </div>
        </div>
        <DialogFooter className="shrink-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {tc('cancel')}
          </Button>
          <Button
            type="button"
            id="prod-tour-batch-confirm"
            className="bg-brand-primary hover:bg-brand-primary-hover"
            onClick={onConfirm}
          >
            {t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProductionTourNewBatchDialog;