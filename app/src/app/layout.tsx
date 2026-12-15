import { ReactNode } from 'react';

import { Link } from '@repo/ui/link';

import { ChatWidgetMount } from '@/components/chat-widget-mount';
import '@/styles/globals.css';

export const metadata = {
  title: '생산 품질 대시보드',
};

const RootLayout = ({ children }: { children: ReactNode }) => {
  return (
    <html lang="ko">
      <body>
        <header className="flex flex-wrap items-center gap-6 border-b px-6 py-3">
          <span className="font-semibold">생산 품질</span>
          <nav className="flex gap-4 text-sm">
            <Link href="/">요약</Link>
            <Link href="/batches">배치 목록</Link>
          </nav>
        </header>
        <div className="mx-auto w-full max-w-6xl">{children}</div>
        <ChatWidgetMount />
      </body>
    </html>
  );
};

export default RootLayout;
