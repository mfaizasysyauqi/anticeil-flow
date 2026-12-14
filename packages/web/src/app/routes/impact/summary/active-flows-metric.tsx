import { FlowStatus, PlatformAnalyticsReport } from '@activepieces/shared';
import { t } from 'i18next';
import { Workflow } from 'lucide-react';

import { MetricCard, MetricCardSkeleton } from './metric-card';

type ActiveFlowsMetricProps = {
  report?: PlatformAnalyticsReport;
};

export const ActiveFlowsMetric = ({ report }: ActiveFlowsMetricProps) => {
  if (!report) {
    return <MetricCardSkeleton />;
  }

  const flows = report.flows ?? [];
  const activeFlows = flows.filter(
    (flow) => flow.status === FlowStatus.ENABLED,
  ).length;
  const totalFlows = flows.length;

  return (
    <MetricCard
      icon={Workflow}
      title={t('Active Flows')}
      value={activeFlows.toLocaleString()}
      description={t('Number of currently active flows')}
      subtitle={t('{total} total flows created', {
        total: totalFlows.toLocaleString(),
      })}
      iconColor="text-swatch-1-mark"
      iconBgColor="bg-swatch-1-surface"
    />
  );
};
