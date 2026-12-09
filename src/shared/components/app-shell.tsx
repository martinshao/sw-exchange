import Link from 'next/link';
import { ArrowUpRight, Layers2 } from 'lucide-react';
import type { ReactNode } from 'react';
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">
        跳转到内容
      </a>
      <header className="header">
        <div className="header-inner">
          <Link href="/zh-CN" className="brand" aria-label="Exchange Web 首页">
            <span className="brand-mark">
              <Layers2 size={22} />
            </span>
            exchange<span className="brand-dot">.</span>
          </Link>
          <nav aria-label="主导航">
            <Link href="/zh-CN/markets">行情</Link>
            <Link href="/zh-CN/trade">现货交易</Link>
            <Link href="/zh-CN/assets">资产</Link>
          </nav>
          <span className="demo-badge">模拟环境</span>
          <Link className="account-link" href="/zh-CN/account">
            个人中心 <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer>
        <span>© 2026 Exchange Web</span>
        <span>
          <i className="status-dot" /> 本地模拟数据 · 无真实资金交易
        </span>
        <span>Project A / Foundation v0.1</span>
      </footer>
    </>
  );
}
