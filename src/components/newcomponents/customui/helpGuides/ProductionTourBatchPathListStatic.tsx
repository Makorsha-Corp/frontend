import React from 'react';
import { useTranslation } from 'react-i18next';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export interface ProductionTourBatchPathListStaticProps {
  className?: string;
  'data-help-tour'?: string;
}

const ProductionTourBatchPathListStatic: React.FC<ProductionTourBatchPathListStaticProps> = ({
  className,
  'data-help-tour': dataHelpTour,
}) => {
  const { t } = useTranslation('production');

  return (
    <ul className={cn('flex flex-col gap-1.5', className)} data-help-tour={dataHelpTour}>
      <li>
        <div
          className={cn(
            'flex items-center gap-2 rounded-md border border-brand-primary/50 bg-brand-primary/5 px-2.5 py-2',
          )}
        >
          <Switch checked disabled aria-readonly />
          <span className="text-xs text-muted-foreground tabular-nums">1</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {t('helpGuideProduction.sampleLineName')}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {t('helpGuideProduction.sampleMachineName')}
          </span>
        </div>
      </li>
      <li>
        <div className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-2">
          <Switch checked={false} disabled aria-readonly />
          <span className="text-xs text-muted-foreground tabular-nums">2</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-muted-foreground">
            {t('helpGuideProduction.sampleLineName2')}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {t('helpGuideProduction.sampleMachineName2')}
          </span>
        </div>
      </li>
    </ul>
  );
};

export default ProductionTourBatchPathListStatic;