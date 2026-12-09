import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppProviders } from '@/providers/app-providers';
import '@/styles/globals.css';
export const metadata: Metadata = {
  title: 'Exchange Web · 市场总览',
  description: 'Exchange Web AI Coding 工程化实践 · 本地模拟行情工作台',
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
