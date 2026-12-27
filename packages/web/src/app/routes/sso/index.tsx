import { t } from 'i18next';
import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { authenticationApi } from '@/api/authentication-api';
import { authenticationSession } from '@/lib/authentication-session';

export function SsoPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const started = useRef(false);
  const token = searchParams.get('token');

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    if (!token) {
      navigate('/sign-in', { replace: true });
      return;
    }
    authenticationSession.clearSession();
    authenticationApi
      .claimSsoToken({ token })
      .then((response) => {
        authenticationSession.saveResponse(response, false);
        navigate('/', { replace: true });
      })
      .catch(() => {
        navigate('/sign-in', { replace: true });
      });
  }, [navigate, token]);

  return (
    <div className="flex h-dvh w-full items-center justify-center bg-gray-1 text-sm text-gray-11">
      {t('Signing you in...')}
    </div>
  );
}
