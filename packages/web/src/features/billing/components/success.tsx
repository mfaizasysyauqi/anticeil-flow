import { tryCatchSync } from '@activepieces/shared';
import { useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { Check, Clock, TrendingDown, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { LoadingSpinner } from '@/components/custom/spinner';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { platformBillingApi } from '../api/billing-plans-api';
import { billingMutations, refreshBillingCaches } from '../hooks/billing-hooks';

const REDIRECT_DELAY_MS = 5000;

export const Success = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [outcome, setOutcome] = useState<PaymentOutcome>({
    kind: 'checking',
  });

  const action = searchParams.get('action') || '';

  const { mutate: finalize } = billingMutations.useRefreshSubscription();

  const verifyPayment = useCallback(async () => {
    setOutcome({ kind: 'checking' });
    const orderId = searchParams.get('order_id') || undefined;
    try {
      if (orderId) {
        const res = await platformBillingApi.verifyMidtransPayment({ orderId });
        if (res.success) {
          tryCatchSync(() => localStorage.removeItem('anticeil_pending_order'));
          refreshBillingCaches(queryClient);
          finalize();
          setOutcome({ kind: 'confirmed' });
          return;
        }
        setOutcome({ kind: 'not-confirmed', message: res.message ?? null });
        return;
      }
    } catch (e) {
      setOutcome({ kind: 'not-confirmed', message: null });
      return;
    }
    finalize();
    setOutcome({ kind: 'confirmed' });
  }, [finalize, queryClient, searchParams]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  const leave = useCallback(
    (path: string) => {
      refreshBillingCaches(queryClient);
      navigate(path);
    },
    [navigate, queryClient],
  );

  useEffect(() => {
    if (outcome.kind !== 'confirmed') {
      return;
    }
    const timer = setTimeout(
      () => leave('/platform/billing'),
      REDIRECT_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [outcome.kind, leave]);

  if (outcome.kind === 'checking') {
    return (
      <div className="h-full bg-gray-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <CardContent className="pt-8 pb-6 px-6">
            <div className="flex flex-col items-center gap-4">
              <LoadingSpinner />
              <p className="text-lg text-gray-11">
                {t('Finalizing your payment…')}
              </p>
            </div>
          </CardContent>
        </div>
      </div>
    );
  }

  if (outcome.kind === 'not-confirmed') {
    return (
      <div className="h-full bg-gray-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <CardContent className="pt-8 pb-6 px-6">
            <div className="text-center space-y-6">
              <div className="mx-auto w-20 h-20 rounded-full flex items-center justify-center bg-warning-3">
                <Clock className="w-10 h-10 text-warning-11" />
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-semibold text-gray-12">
                  {t('Payment not confirmed yet')}
                </h1>
                <p className="text-lg text-gray-11">
                  {outcome.message ??
                    t('We could not confirm your payment with Midtrans.')}
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <Button onClick={verifyPayment} className="w-full">
                  {t('Check again')}
                </Button>

                <Button
                  onClick={() => leave('/platform/billing')}
                  variant="outline"
                  className="w-full"
                >
                  {t('View Billing Details')}
                </Button>
              </div>
            </div>
          </CardContent>
        </div>
      </div>
    );
  }

  const config = actionConfig(action);

  return (
    <div className="h-full bg-gray-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <CardContent className="pt-8 pb-6 px-6">
          <div className="text-center space-y-6">
            <div
              className={cn(
                'mx-auto w-20 h-20 rounded-full flex items-center justify-center',
                config.iconBg,
              )}
            >
              <config.icon className={cn('w-10 h-10', config.iconColor)} />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-gray-12">
                {config.title}
              </h1>
              <p className="text-lg text-gray-11">{config.description}</p>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <Button onClick={() => leave('/')} className="w-full">
                {t('Go to Dashboard')}
              </Button>

              <Button
                onClick={() => leave('/platform/billing')}
                variant="outline"
                className="w-full"
              >
                {t('View Billing Details')}
              </Button>
            </div>

            <p className="text-xs text-gray-11">
              {t('Redirecting to billing shortly...')}
            </p>
          </div>
        </CardContent>
      </div>
    </div>
  );
};

function actionConfig(action: string): {
  icon: typeof Check;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
} {
  switch (action) {
    case 'upgrade':
      return {
        icon: TrendingUp,
        iconBg: 'bg-success-3',
        iconColor: 'text-success-11',
        title: t('Successfully Upgraded!'),
        description: t('Subscription updated successfully'),
      };
    case 'downgrade':
      return {
        icon: TrendingDown,
        iconBg: 'bg-warning-3',
        iconColor: 'text-warning-11',
        title: t('Plan Downgraded'),
        description: t('Subscription updated successfully'),
      };
    case 'create':
      return {
        icon: Check,
        iconBg: 'bg-accent-3',
        iconColor: 'text-accent-11',
        title: t('Success!'),
        description: t('Subscription created successfully'),
      };
    default:
      return {
        icon: Check,
        iconBg: 'bg-accent-3',
        iconColor: 'text-accent-11',
        title: t('Success!'),
        description: t('Subscription updated successfully'),
      };
  }
}

type PaymentOutcome =
  | { kind: 'checking' }
  | { kind: 'confirmed' }
  | { kind: 'not-confirmed'; message: string | null };
