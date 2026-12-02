import React from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { PRODUCTION_TOUR_STORY, tourItemLabel } from '@/features/helpGuides/productionTourStory';

const ProductionTourBatchStepMaterialsStatic: React.FC = () => {
  const { t } = useTranslation('production');
  const rows = [
    {
      name: tourItemLabel(t('helpGuideProduction.sampleInput'), PRODUCTION_TOUR_STORY.inputUnit),
      role: 'input',
      qty: PRODUCTION_TOUR_STORY.inputQty,
    },
    {
      name: tourItemLabel(t('helpGuideProduction.sampleOutput'), PRODUCTION_TOUR_STORY.outputUnit),
      role: 'output',
      qty: PRODUCTION_TOUR_STORY.outputQty,
    },
  ];

  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li
          key={row.role}
          className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2 text-sm"
        >
          <div className="min-w-0 flex-1 truncate">
            {row.name} <span className="text-muted-foreground">({row.role})</span>
          </div>
          <Input
            readOnly
            className="h-8 w-[4.5rem] shrink-0 self-end px-1.5 tabular-nums bg-muted/50 sm:self-auto"
            value={row.qty}
            aria-label={`Quantity for ${row.role}`}
          />
        </li>
      ))}
    </ul>
  );
};

export default ProductionTourBatchStepMaterialsStatic;