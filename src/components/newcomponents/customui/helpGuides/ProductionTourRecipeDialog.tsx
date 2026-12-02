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
import { PRODUCTION_TOUR_STORY } from '@/features/helpGuides/productionTourStory';

export interface ProductionTourRecipeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const ProductionTourRecipeDialog: React.FC<ProductionTourRecipeDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  const { t } = useTranslation('production');
  const { t: tc } = useTranslation('common');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[440px]"
        data-help-tour="production.tour-add-recipe-form"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{t('addProductRecipe')}</DialogTitle>
          <DialogDescription>{t('addRecipeDialogHint')}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>{t('formulaCodeLabel')}</Label>
            <Input
              readOnly
              value={t('helpGuideProduction.sampleRecipeCode')}
              className="bg-muted/50"
            />
          </div>
          <div className="grid gap-2">
            <Label>{t('copyFrom')}</Label>
            <Input readOnly value={t('blankRecipe')} className="bg-muted/50" />
          </div>
          <div className="grid gap-2">
            <Label>{t('name')}</Label>
            <Input readOnly value={t('helpGuideProduction.sampleRecipe')} className="bg-muted/50" />
          </div>
          <div className="grid gap-2">
            <Label>{t('descriptionOptional')}</Label>
            <Input readOnly value={PRODUCTION_TOUR_STORY.recipeDescription} className="bg-muted/50" />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {tc('cancel')}
          </Button>
          <Button
            type="button"
            id="prod-tour-recipe-confirm"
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

export default ProductionTourRecipeDialog;