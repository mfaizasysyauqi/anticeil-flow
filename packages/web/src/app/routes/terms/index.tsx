import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';
import { FullLogo } from '@/components/custom/full-logo';
import { Button } from '@/components/ui/button';

export function TermsPage() {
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
            <Link to="/privacy">
              <Button variant="ghost" size="sm">
                {t('Privacy Policy')}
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
            <FileText className="w-3.5 h-3.5" /> {t('legal.terms.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t('legal.terms.title')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('legal.terms.updated')}
          </p>
        </div>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8 text-sm leading-relaxed">
          {/* Summary */}
          <div className="p-4 rounded-xl border bg-muted/40 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {t('legal.terms.summary_label')}{' '}
              </span>
              {t('legal.terms.summary_pre')}{' '}
              (
              <a href="https://anticeil.com" className="text-primary underline">
                anticeil.com
              </a>
              ). {t('legal.terms.summary_mid')}{' '}
              <strong>Midtrans</strong> {t('legal.terms.summary_post')}
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s1_title')}
            </h2>
            <p>
              {t('legal.terms.s1_p1_pre')} <strong>Anticeil</strong>{' '}
              {t('legal.terms.s1_p1_mid')} <strong>anticeil.com</strong>.
            </p>
            <p>{t('legal.terms.s1_p2')}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s2_title')}
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>{t('legal.terms.s2_li1')}</li>
              <li>{t('legal.terms.s2_li2')}</li>
              <li>{t('legal.terms.s2_li3')}</li>
              <li>{t('legal.terms.s2_li4')}</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s3_title')}
            </h2>
            <p>
              {t('legal.terms.s3_intro_pre')}{' '}
              <strong>{t('legal.terms.s3_currency')}</strong>{' '}
              {t('legal.terms.s3_intro_post')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-3 not-prose">
              <div className="p-4 rounded-xl border bg-card">
                <div className="font-bold text-base">
                  {t('legal.terms.plan_free_name')}
                </div>
                <div className="text-2xl font-extrabold mt-1">Rp 0</div>
                <div className="text-xs text-muted-foreground">
                  {t('legal.terms.plan_free_period')}
                </div>
                <ul className="mt-3 text-xs space-y-1 text-muted-foreground">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_free_f1')}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_free_f2')}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_free_f3')}
                  </li>
                </ul>
              </div>
              <div className="p-4 rounded-xl border-2 border-primary bg-card relative">
                <div className="font-bold text-base text-primary">
                  {t('legal.terms.plan_plus_name')}
                </div>
                <div className="text-2xl font-extrabold mt-1">Rp 299.000</div>
                <div className="text-xs text-muted-foreground">
                  {t('legal.terms.plan_plus_period')}
                </div>
                <ul className="mt-3 text-xs space-y-1 text-muted-foreground">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_plus_f1')}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_plus_f2')}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_plus_f3')}
                  </li>
                </ul>
              </div>
              <div className="p-4 rounded-xl border bg-card">
                <div className="font-bold text-base">
                  {t('legal.terms.plan_team_name')}
                </div>
                <div className="text-2xl font-extrabold mt-1">Rp 2.990.000</div>
                <div className="text-xs text-muted-foreground">
                  {t('legal.terms.plan_team_period')}
                </div>
                <ul className="mt-3 text-xs space-y-1 text-muted-foreground">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_team_f1')}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_team_f2')}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />{' '}
                    {t('legal.terms.plan_team_f3')}
                  </li>
                </ul>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {t('legal.terms.s3_tax_note')}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s4_title')}
            </h2>
            <p>
              {t('legal.terms.s4_intro_pre')}{' '}
              <strong>Midtrans (PT Midtrans)</strong>{' '}
              {t('legal.terms.s4_intro_post')}
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>{t('legal.terms.s4_li1_label')}</strong>{' '}
                {t('legal.terms.s4_li1_val')}
              </li>
              <li>
                <strong>{t('legal.terms.s4_li2_label')}</strong>{' '}
                {t('legal.terms.s4_li2_val')}
              </li>
              <li>
                <strong>{t('legal.terms.s4_li3_label')}</strong>{' '}
                {t('legal.terms.s4_li3_val')}
              </li>
            </ul>
            <p>{t('legal.terms.s4_p2')}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s5_title')}
            </h2>
            <p>{t('legal.terms.s5_intro')}</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>{t('legal.terms.s5_li1_label')}</strong>{' '}
                {t('legal.terms.s5_li1_val')}
              </li>
              <li>
                <strong>{t('legal.terms.s5_li2_label')}</strong>{' '}
                {t('legal.terms.s5_li2_pre')}{' '}
                <strong>{t('legal.terms.s5_li2_days')}</strong>{' '}
                {t('legal.terms.s5_li2_post')}
              </li>
              <li>
                <strong>{t('legal.terms.s5_li3_label')}</strong>{' '}
                {t('legal.terms.s5_li3_pre')}{' '}
                <a
                  href="mailto:anticeil.official@gmail.com"
                  className="text-primary underline"
                >
                  anticeil.official@gmail.com
                </a>{' '}
                {t('legal.terms.s5_li3_post')}
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s6_title')}
            </h2>
            <p>{t('legal.terms.s6_p1')}</p>
            <p>{t('legal.terms.s6_p2')}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s7_title')}
            </h2>
            <p>{t('legal.terms.s7_p1')}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s8_title')}
            </h2>
            <p>{t('legal.terms.s8_p1')}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground border-b pb-2">
              {t('legal.terms.s9_title')}
            </h2>
            <p>{t('legal.terms.s9_p1')}</p>
            <div className="p-4 rounded-xl border bg-muted/20 text-xs sm:text-sm space-y-1">
              <div>
                <strong>{t('legal.terms.contact_org')}</strong>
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

export default TermsPage;
