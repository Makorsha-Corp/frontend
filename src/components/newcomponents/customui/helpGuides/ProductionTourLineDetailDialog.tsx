import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { PRODUCTION_TOUR_BATCH_NUMBER } from '@/features/helpGuides/productionTourSnapshotModel';
import { PRODUCTION_TOUR_STORY } from '@/features/helpGuides/productionTourStory';
import { machineStatusDotClass } from '@/lib/machineVisualStatus';

export type ProductionTourLineDetailTab = 'overview' | 'setup';

export interface ProductionTourLineDetailDialogProps {
  open: boolean;
  tab: ProductionTourLineDetailTab;
  onTabChange: (tab: ProductionTourLineDetailTab) => void;
  onOpenChange: (open: boolean) => void;
}

const ProductionTourLineDetailDialog: React.FC<ProductionTourLineDetailDialogProps> = ({
  open,
  tab,
  onTabChange,
  onOpenChange,
}) => {
  const { t } = useTranslation('production');
  const { t: tc } = useTranslation('common');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex h-[66vh] max-h-[66vh] w-[min(56rem,94vw)] max-w-none flex-col overflow-hidden p-6"
        data-help-tour="production.tour-line-detail"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <Tabs
          value={tab}
          onValueChange={(value) => onTabChange(value as ProductionTourLineDetailTab)}
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <DialogHeader className="shrink-0 space-y-0 text-left">
            <div className="flex items-start gap-4 pr-14">
              <div className="min-w-0 flex-1 space-y-0.5">
                <DialogTitle className="leading-tight">{t('helpGuideProduction.sampleLineName')}</DialogTitle>
                <DialogDescription className="line-clamp-2">
                  {PRODUCTION_TOUR_STORY.lineDescription}
                </DialogDescription>
              </div>
              <TabsList
                className="h-9 w-fit shrink-0"
                data-help-tour="production.tour-line-detail-tabs"
              >
                <TabsTrigger value="overview" className="px-3 text-sm">
                  {t('helpGuideProduction.lineDetailTabOverview')}
                </TabsTrigger>
                <TabsTrigger
                  value="setup"
                  className="px-3 text-sm"
                  data-help-tour="production.tour-line-detail-tab-setup"
                >
                  {t('helpGuideProduction.lineDetailTabSetup')}
                </TabsTrigger>
              </TabsList>
            </div>
          </DialogHeader>

          <TabsContent
            value="overview"
            className="mt-3 min-h-0 flex-1 overflow-y-auto data-[state=inactive]:hidden"
            data-help-tour="production.tour-line-detail-overview"
          >
            <div className="space-y-3 pr-1">
              <section className="space-y-1.5" data-help-tour="production.tour-line-detail-machines">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('machines')}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-muted/35 px-2 py-1 text-sm">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${machineStatusDotClass.running}`}
                      aria-hidden
                    />
                    <span className="truncate">{t('helpGuideProduction.sampleMachineName')}</span>
                  </span>
                </div>
              </section>

              <section className="space-y-1.5" data-help-tour="production.tour-line-detail-performance">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('helpGuideProduction.lineDetailPerformanceHeading')}
                </h3>
                <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums">
                  <div className="flex gap-1.5">
                    <dt className="text-muted-foreground">{t('helpGuideProduction.lineDetailBatchesLabel')}</dt>
                    <dd className="font-medium">{t('helpGuideProduction.sampleLineDetailBatchCount')}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="text-muted-foreground">{t('helpGuideProduction.lineDetailOutputLabel')}</dt>
                    <dd className="font-medium">{t('helpGuideProduction.sampleLineDetailOutput')}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="text-muted-foreground">{t('helpGuideProduction.lineDetailYieldLabel')}</dt>
                    <dd className="font-medium">{t('helpGuideProduction.sampleLineDetailYield')}</dd>
                  </div>
                </dl>
              </section>

              <div className="grid gap-3 sm:grid-cols-2" data-help-tour="production.tour-line-detail-now">
                <section className="space-y-1.5">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t('helpGuideProduction.lineDetailNowHeading')}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground">
                    <span className="font-medium">{PRODUCTION_TOUR_BATCH_NUMBER}</span>
                    <span className="text-muted-foreground"> ({t('helpGuideProduction.sampleStep')})</span>
                  </p>
                </section>
                <section className="space-y-1.5">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t('helpGuideProduction.lineDetailRecipesHeading')}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground">{t('helpGuideProduction.sampleRecipe')}</p>
                </section>
              </div>
            </div>
          </TabsContent>

          <TabsContent
            value="setup"
            className="mt-3 min-h-0 flex-1 overflow-y-auto data-[state=inactive]:hidden"
            data-help-tour="production.tour-line-detail-setup"
          >
            <div className="space-y-3 pr-1">
              <div className="grid gap-1.5">
                <Label htmlFor="prod-tour-line-detail-name">{t('name')}</Label>
                <Input
                  id="prod-tour-line-detail-name"
                  readOnly
                  value={t('helpGuideProduction.sampleLineName')}
                  className="bg-muted/50"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="prod-tour-line-detail-description">{t('descriptionOptional')}</Label>
                <Textarea
                  id="prod-tour-line-detail-description"
                  readOnly
                  value={PRODUCTION_TOUR_STORY.lineDescription}
                  rows={3}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('machines')}</Label>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="font-normal">
                    {t('helpGuideProduction.sampleMachineName')}
                  </Badge>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {tab === 'setup' ? (
          <DialogFooter className="shrink-0 gap-2 sm:justify-between">
            <Button type="button" variant="destructive" disabled>
              {t('helpGuideProduction.lineDetailDeactivate')}
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                id="prod-tour-line-detail-close"
                onClick={() => onOpenChange(false)}
              >
                {tc('close')}
              </Button>
              <Button type="button" disabled>
                {t('helpGuideProduction.lineDetailSave')}
              </Button>
            </div>
          </DialogFooter>
        ) : (
          <DialogFooter className="shrink-0">
            <Button
              type="button"
              variant="outline"
              id="prod-tour-line-detail-close-overview"
              onClick={() => onOpenChange(false)}
            >
              {tc('close')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => onTabChange('setup')}>
              {t('helpGuideProduction.lineDetailEditSetup')}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProductionTourLineDetailDialog;