import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck, EyeOff, Server, UserCheck } from 'lucide-react';
import { FullLogo } from '@/components/custom/full-logo';
import { Button } from '@/components/ui/button';

export function PrivacyPage() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2">
            <FullLogo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/terms">
              <Button variant="ghost" size="sm">
                {t('Terms of Service')}
              </Button>
            </Link>
            <Link to="/docs">
              <Button variant="ghost" size="sm">
                {t('Docs')}
              </Button>
            </Link>
            <Link to="/sign-in">
              <Button size="sm">{t('Sign in')}</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {t('Back to Home')}
          </Link>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> {t('legal.privacy.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t('legal.privacy.title')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('legal.privacy.updated')}
          </p>
        </div>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8 text-sm leading-relaxed">
          {/* Summary */}
          <div className="p-4 rounded-xl border bg-muted/40 flex items-start gap-3">
            <Lock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {t('legal.privacy.summary_label')}{' '}
              </span>
              {t('legal.privacy.summary_pre')} <strong>Midtrans</strong>.
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.privacy.s1_title')}
            </h2>
            <p>{t('legal.privacy.s1_intro')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-2 not-prose">
              <div className="p-3.5 rounded-lg border bg-card">
                <div className="font-semibold text-sm flex items-center gap-2 mb-1">
                  <UserCheck className="w-4 h-4 text-primary" />{' '}
                  {t('legal.privacy.c1_title')}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('legal.privacy.c1_desc')}
                </p>
              </div>
              <div className="p-3.5 rounded-lg border bg-card">
                <div className="font-semibold text-sm flex items-center gap-2 mb-1">
                  <Server className="w-4 h-4 text-primary" />{' '}
                  {t('legal.privacy.c2_title')}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('legal.privacy.c2_desc')}
                </p>
              </div>
              <div className="p-3.5 rounded-lg border bg-card">
                <div className="font-semibold text-sm flex items-center gap-2 mb-1">
                  <EyeOff className="w-4 h-4 text-primary" />{' '}
                  {t('legal.privacy.c3_title')}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('legal.privacy.c3_desc')}
                </p>
              </div>
              <div className="p-3.5 rounded-lg border bg-card">
                <div className="font-semibold text-sm flex items-center gap-2 mb-1">
                  <Lock className="w-4 h-4 text-primary" />{' '}
                  {t('legal.privacy.c4_title')}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('legal.privacy.c4_desc')}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.privacy.s2_title')}
            </h2>
            <p>
              {t('legal.privacy.s2_p1_pre')}{' '}
              <strong>{t('legal.privacy.s2_p1_bold')}</strong>{' '}
              {t('legal.privacy.s2_p1_post')}
            </p>
            <p>{t('legal.privacy.s2_p2')}</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                {t('legal.privacy.s2_li1_pre')} <strong>Midtrans Snap</strong>{' '}
                {t('legal.privacy.s2_li1_post')}
              </li>
              <li>
                {t('legal.privacy.s2_li2_pre')}{' '}
                <strong>
                  PCI-DSS (Payment Card Industry Data Security Standard) Level 1
                </strong>
                .
              </li>
              <li>{t('legal.privacy.s2_li3')}</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.privacy.s3_title')}
            </h2>
            <p>{t('legal.privacy.s3_intro')}</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>{t('legal.privacy.s3_li1')}</li>
              <li>{t('legal.privacy.s3_li2')}</li>
              <li>{t('legal.privacy.s3_li3')}</li>
              <li>{t('legal.privacy.s3_li4')}</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.privacy.s4_title')}
            </h2>
            <p>{t('legal.privacy.s4_intro')}</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>{t('legal.privacy.s4_li1_label')}</strong>{' '}
                {t('legal.privacy.s4_li1_val')}
              </li>
              <li>
                <strong>{t('legal.privacy.s4_li2_label')}</strong>{' '}
                {t('legal.privacy.s4_li2_val')}
              </li>
              <li>
                <strong>{t('legal.privacy.s4_li3_label')}</strong>{' '}
                {t('legal.privacy.s4_li3_val')}
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.privacy.s5_title')}
            </h2>
            <p>{t('legal.privacy.s5_intro')}</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>{t('legal.privacy.s5_li1_label')}</strong>{' '}
                {t('legal.privacy.s5_li1_val')}
              </li>
              <li>
                <strong>{t('legal.privacy.s5_li2_label')}</strong>{' '}
                {t('legal.privacy.s5_li2_val')}
              </li>
              <li>
                <strong>{t('legal.privacy.s5_li3_label')}</strong>{' '}
                {t('legal.privacy.s5_li3_val')}
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.privacy.s6_title')}
            </h2>
            <p>{t('legal.privacy.s6_intro')}</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>{t('legal.privacy.s6_li1')}</li>
              <li>{t('legal.privacy.s6_li2')}</li>
              <li>{t('legal.privacy.s6_li3')}</li>
              <li>{t('legal.privacy.s6_li4')}</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.privacy.s7_title')}
            </h2>
            <p>{t('legal.privacy.s7_intro')}</p>
            <div className="p-4 rounded-xl border bg-muted/20 text-xs sm:text-sm space-y-1">
              <div>
                <strong>{t('legal.privacy.contact_org')}</strong>
              </div>
              <div>
                {t('Email')}:{' '}
                <a
                  href="mailto:anticeil.official@gmail.com"
                  className="text-primary underline"
                >
                  anticeil.official@gmail.com
                </a>
              </div>
              <div>
                {t('legal.common.website')}:{' '}
                <a
                  href="https://anticeil.com"
                  className="text-primary underline"
                >
                  https://anticeil.com
                </a>
              </div>
              <div>{t('legal.common.location')}</div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>{t('legal.common.copyright', { year })}</div>
          <div className="flex items-center gap-4">
            <Link to="/terms" className="hover:text-foreground underline">
              {t('Terms of Service')}
            </Link>
            <Link to="/privacy" className="hover:text-foreground underline">
              {t('Privacy Policy')}
            </Link>
            <Link to="/docs" className="hover:text-foreground underline">
              {t('Docs')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PrivacyPage;
