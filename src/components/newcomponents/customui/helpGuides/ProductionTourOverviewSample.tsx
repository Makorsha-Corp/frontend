import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ProductionTourKpiRow from '@/components/newcomponents/customui/helpGuides/ProductionTourKpiRow';

/** Snapshot overview — KPI row + static by-line table, no API. */
const ProductionTourOverviewSample: React.FC = () => {
  const { t } = useTranslation('production');
  const lineName = t('helpGuideProduction.sampleLineName');

  return (
    <div className="space-y-6">
      <ProductionTourKpiRow data-help-tour="production.tour-overview" />

      <Card className="border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t('byLine')}</CardTitle>
          <p className="text-xs text-muted-foreground">{t('helpGuideProduction.sampleDate')}</p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-2 pr-2 font-medium">{t('line')}</th>
                  <th className="pb-2 px-2 text-right text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {t('kpi_batch_count')}
                  </th>
                  <th className="pb-2 px-2 text-right text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {t('kpi_time_vs_plan_pct')}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/60">
                  <td className="py-2.5 pr-2 font-medium">{lineName}</td>
                  <td className="py-2.5 px-2 text-right tabular-nums">3</td>
                  <td className="py-2.5 px-2 text-right tabular-nums">96.1%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductionTourOverviewSample;