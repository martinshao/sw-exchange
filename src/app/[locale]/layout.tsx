import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { isSupportedLocale } from '@/i18n/config';
import { AppShell } from '@/shared/components/app-shell';
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  return <AppShell>{children}</AppShell>;
}
