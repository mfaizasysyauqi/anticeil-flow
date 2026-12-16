import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { flagsHooks } from '@/hooks/flags-hooks';

type PageTitleProps = {
  title: string;
  children: React.ReactNode;
};

const PageTitle = ({ title, children }: PageTitleProps) => {
  const { t } = useTranslation();
  const websiteBranding = flagsHooks.useWebsiteBranding();
  const translatedTitle = t(title);

  useEffect(() => {
    document.title = `${translatedTitle} | ${websiteBranding.websiteName}`;
  }, [translatedTitle, websiteBranding.websiteName]);

  return children;
};

PageTitle.displayName = 'PageTitle';

export { PageTitle };
