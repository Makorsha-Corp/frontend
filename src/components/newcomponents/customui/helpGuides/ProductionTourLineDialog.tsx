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
import { machineStatusDotClass } from '@/lib/machineVisualStatus';
import { cn } from '@/lib/utils';
import { PRODUCTION_TOUR_STORY } from '@/features/helpGuides/productionTourStory';

export interface ProductionTourLineDialogProps {
  open: boolean;
  lineMachineAdded: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenMachinePicker: () => void;
  onConfirm: () => void;
}

const ProductionTourLineDialog: React.FC<ProductionTourLineDialogProps> = ({
  open,
  lineMachineAdded,
  onOpenChange,
  onOpenMachinePicker,
  onConfirm,
}) => {
  const { t } = useTranslation('production');
  const { t: tc } = useTranslation('common');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[90vh] w-[min(32rem,94vw)] max-w-none flex-col overflow-hidden sm:max-w-none"
        data-help-tour="production.tour-add-line"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{t('addLine')}</DialogTitle>
          <DialogDescription>{t('addLineHint')}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-4">
          <div className="grid gap-2">
            <Label>{t('factory')}</Label>
            <Input readOnly value={t('helpGuideProduction.sampleFactory')} className="bg-muted/50" />
          </div>
          <div className="grid gap-2">
            <Label>{t('name')}</Label>
            <Input readOnly value={t('helpGuideProduction.sampleLineName2')} className="bg-muted/50" />
          </div>
          <div className="grid gap-2">
            <Label>{t('descriptionOptional')}</Label>
            <Input readOnly value={PRODUCTION_TOUR_STORY.lineDescription} className="bg-muted/50" />
          </div>
          <div className="space-y-2" data-help-tour="production.tour-line-machines-field">
            <Label>{t('machines')}</Label>
            {lineMachineAdded ? (
              <MotionSafeMachineChip label={t('helpGuideProduction.sampleMachineName2')} />
            ) : (
              <p className="text-sm text-muted-foreground">{t('helpGuideProduction.lineNoMachinesYet')}</p>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9"
              id="prod-tour-line-add-machine"
              data-help-tour="production.tour-line-add-machine"
              onClick={onOpenMachinePicker}
            >
              {lineMachineAdded
                ? t('helpGuideProduction.lineChangeMachines')
                : t('helpGuideProduction.lineChooseMachines')}
            </Button>
          </div>
        </div>
        <DialogFooter className="shrink-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {tc('cancel')}
          </Button>
          <Button
            type="button"
            id="prod-tour-line-confirm"
            className="bg-brand-primary hover:bg-brand-primary-hover"
            disabled={!lineMachineAdded}
            onClick={onConfirm}
          >
            {t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

function MotionSafeMachineChip({ label }: { label: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-muted/35 px-2 py-1 text-sm">
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', machineStatusDotClass.running)} aria-hidden />
      <span className="truncate">{label}</span>
    </span>
  );
}

export default ProductionTourLineDialog;