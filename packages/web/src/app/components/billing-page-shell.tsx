import { isNil } from '@activepieces/core-utils';
import { PlatformBillingInformation } from '@activepieces/shared';
import { t } from 'i18next';
import { ReactNode } from 'react';

import { DataFetchErrorState } from '@/components/custom/data-fetch-error-state';
import { LoadingSpinner } from '@/components/custom/spinner';
import { billingQueries } from '@/features/billing';
import { platformHooks } from '@/hooks/platform-hooks';

export function BillingPageShell({ children }: BillingPageShellProps) {
  return <BillingPageContent>{children}</BillingPageContent>;
}

function BillingPageContent({ children }: BillingPageContentProps) {
  const { platform } = platformHooks.useCurrentPlatform();
  const {
    data: info,
    isError,
    refetch,
  } = billingQueries.usePlatformSubscription(platform.id);

  if (isNil(info)) {
    return (
      <div className="h-full flex items-center justify-center w-full">
        {isError ? (
          <DataFetchErrorState
            entity={t('billing information')}
            onRetry={refetch}
          />
        ) : (
          <LoadingSpinner />
        )}
      </div>
    );
  }

  return <>{children({ platform, info })}</>;
}

type CurrentPlatform = ReturnType<
  typeof platformHooks.useCurrentPlatform
>['platform'];

type BillingPageShellRenderParams = {
  platform: CurrentPlatform;
  info: PlatformBillingInformation;
};

type BillingPageContentProps = {
  children: (params: BillingPageShellRenderParams) => ReactNode;
};

type BillingPageShellProps = BillingPageContentProps;
