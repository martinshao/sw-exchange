'use client';
import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowRight,
  Search,
  Activity,
  Globe2,
  BarChart3,
  ChevronDown,
} from 'lucide-react';
import type { Market } from '@/domain/market/types';
import { filterMarkets } from '@/domain/market/filter-markets';
import { formatPrice, formatChange } from '@/shared/utils/format';
import { Button } from '@/shared/ui/button';
import Link from 'next/link';

function Sparkline({
  values,
  negative = false,
  large = false,
}: {
  values: number[];
  negative?: boolean;
  large?: boolean;
}) {
  const width = large ? 760 : 120,
    height = large ? 220 : 40,
    padding = large ? 15 : 3;
  const min = Math.min(...values) - 8,
    max = Math.max(...values) + 8;
  const points = values
    .map(
      (v, i) =>
        `${padding + (i * (width - padding * 2)) / (values.length - 1)},${height - padding - ((v - min) / (max - min)) * (height - padding * 2)}`,
    )
    .join(' ');
  return (
    <svg
      className={`sparkline ${large ? 'large-chart' : ''} ${negative ? 'negative-chart' : ''}`}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${negative ? '下跌' : '上涨'}模拟价格走势`}
      preserveAspectRatio="none"
    >
      {large && (
        <>
          <defs>
            <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[35, 85, 135, 185].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2={width}
              y2={y}
              className="grid-line"
            />
          ))}
          <polygon
            points={`${padding},${height} ${points} ${width - padding},${height}`}
            fill="url(#chart-fill)"
          />
        </>
      )}
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={large ? 2.5 : 1.8}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
function Coin({ market, small = false }: { market: Market; small?: boolean }) {
  return (
    <span
      className={`coin ${small ? 'small' : ''}`}
      style={{ color: market.color, backgroundColor: `${market.color}12` }}
      aria-hidden="true"
    >
      {market.symbol === 'BTC'
        ? '₿'
        : market.symbol === 'ETH'
          ? 'Ξ'
          : market.symbol.slice(0, 1)}
    </span>
  );
}
export function MarketDashboard({ markets }: { markets: Market[] }) {
  const [query, setQuery] = useState('');
  const [symbol, setSymbol] = useState('BTC');
  const [period, setPeriod] = useState('1日');
  const selected = markets.find((m) => m.symbol === symbol) ?? markets[0];
  const filtered = filterMarkets(markets, query);
  const periodValues =
    period === '1日'
      ? selected.history
      : selected.history.map(
          (v, i) => v + Math.sin(i * (period === '1周' ? 0.7 : 0.35)) * 15,
        );
  return (
    <div className="workspace">
      <div className="breadcrumb">
        交易所 <span>/</span> 市场总览
      </div>
      <section className="page-heading">
        <div>
          <div className="heading-line">
            <h1>发现市场的每一次变化</h1>
            <span className="snapshot-label">
              <i className="status-dot" /> 行情快照
            </span>
          </div>
          <p>从全局趋势到每一个交易对，探索你的下一个机会。</p>
        </div>
        <Link href="/zh-CN/trade" className="button dark">
          进入现货交易 <ArrowUpRight size={17} />
        </Link>
      </section>
      <section className="market-stats" aria-label="模拟市场概况">
        <div className="stat">
          <span>
            <Globe2 size={16} /> 总市值
          </span>
          <div>
            $3.42<span className="unit">T</span>
            <small className="positive">↗ +2.38%</small>
          </div>
          <p>全球加密资产市场</p>
        </div>
        <div className="stat">
          <span>
            <BarChart3 size={16} /> 24h 交易量
          </span>
          <div>
            $128.64<span className="unit">B</span>
            <small className="positive">↗ +8.12%</small>
          </div>
          <p>市场交易活跃度</p>
        </div>
        <div className="stat">
          <span>
            <Activity size={16} /> BTC 市场占比
          </span>
          <div>
            56.2<span className="unit">%</span>
            <span className="dominance-bar">
              <i />
            </span>
          </div>
          <p>比特币市场主导率</p>
        </div>
        <div className="stat sentiment">
          <span>市场情绪</span>
          <div>
            76 <small>贪婪</small>
            <span className="sentiment-meter">
              <i />
            </span>
          </div>
          <p>恐惧与贪婪指数 · 模拟</p>
        </div>
      </section>
      <section className="overview-grid" aria-label="行情概览">
        <div className="chart-panel">
          <div className="panel-heading">
            <h2>市场走势</h2>
            <span className="muted">固定快照 · USDT</span>
          </div>
          <div className="chart-toolbar">
            <div className="coin-heading">
              <Coin market={selected} />
              <div>
                <label className="sr-only" htmlFor="chart-symbol">
                  走势图币种
                </label>
                <div className="select-wrap">
                  <select
                    id="chart-symbol"
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                  >
                    {markets.map((m) => (
                      <option key={m.symbol} value={m.symbol}>
                        {m.pair}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} />
                </div>
                <span className="muted">{selected.name}</span>
              </div>
            </div>
            <div className="periods" aria-label="走势周期">
              {['1日', '1周', '1月'].map((p) => (
                <Button
                  key={p}
                  className={p === period ? 'active' : ''}
                  aria-pressed={p === period}
                  onClick={() => setPeriod(p)}
                >
                  {p}
                </Button>
              ))}
            </div>
          </div>
          <div className="chart-price">
            {formatPrice(selected.price)}{' '}
            <span className={selected.change > 0 ? 'positive' : 'negative'}>
              {formatChange(selected.change)} <small>模拟涨跌幅</small>
            </span>
          </div>
          <div className="chart-area">
            <Sparkline
              values={periodValues}
              negative={selected.change < 0}
              large
            />
            <div className="chart-axis">
              <span>{period === '1日' ? '00:00' : '起始'}</span>
              <span>{period === '1日' ? '06:00' : '阶段 1'}</span>
              <span>{period === '1日' ? '12:00' : '阶段 2'}</span>
              <span>{period === '1日' ? '18:00' : '阶段 3'}</span>
              <span>{period === '1日' ? '24:00' : '结束'}</span>
            </div>
          </div>
        </div>
        <aside className="movers-panel">
          <div className="panel-heading">
            <h2>市场焦点</h2>
            <span className="focus-tag">涨幅排行</span>
          </div>
          <p className="muted focus-description">今日值得关注的交易对</p>
          {[...markets]
            .sort((a, b) => b.change - a.change)
            .slice(0, 3)
            .map((m, i) => (
              <button
                key={m.symbol}
                className="mover"
                onClick={() => setSymbol(m.symbol)}
                aria-label={`查看 ${m.symbol} 走势`}
              >
                <span className="rank">{i + 1}</span>
                <Coin market={m} small />
                <span className="mover-name">
                  <strong>{m.symbol}</strong>
                  <small>{m.name}</small>
                </span>
                <span className="mover-value">
                  <strong>{formatPrice(m.price)}</strong>
                  <small className="positive">{formatChange(m.change)}</small>
                </span>
              </button>
            ))}
          <div className="market-note">
            <span className="note-icon">
              <Activity size={18} />
            </span>
            <div>
              <strong>先了解，再探索</strong>
              <p>
                所有行情均为模拟数据，
                <br />
                安心熟悉你的交易工作台。
              </p>
            </div>
          </div>
        </aside>
      </section>
      <section className="markets-panel">
        <div className="markets-heading">
          <div>
            <h2>
              全部行情 <span className="count">{markets.length}</span>
            </h2>
            <p className="muted">发现并关注你感兴趣的数字资产</p>
          </div>
          <label className="search">
            <Search size={17} />
            <input
              aria-label="搜索币种"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索币种 / 交易对"
            />
            {query && (
              <button aria-label="清空搜索" onClick={() => setQuery('')}>
                ×
              </button>
            )}
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">币种</th>
                <th scope="col">最新价格</th>
                <th scope="col">24h 涨跌幅</th>
                <th scope="col">24h 交易量</th>
                <th scope="col">市值</th>
                <th scope="col">近 24h 走势</th>
                <th scope="col">
                  <span className="sr-only">操作</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.symbol}>
                  <td>
                    <div className="table-coin">
                      <Coin market={m} small />
                      <strong>
                        {m.symbol}
                        <small>{m.name}</small>
                      </strong>
                      <span className="quote">/ USDT</span>
                    </div>
                  </td>
                  <td className="price-cell">{formatPrice(m.price)}</td>
                  <td>
                    <span
                      className={
                        m.change > 0 ? 'change positive' : 'change negative'
                      }
                    >
                      {m.change > 0 ? (
                        <ArrowUpRight size={14} />
                      ) : (
                        <ArrowDownRight size={14} />
                      )}{' '}
                      {formatChange(m.change)}
                    </span>
                  </td>
                  <td>${m.volume}</td>
                  <td>${m.marketCap}</td>
                  <td>
                    <Sparkline values={m.history} negative={m.change < 0} />
                  </td>
                  <td>
                    <Button
                      className="row-action"
                      onClick={() => {
                        setSymbol(m.symbol);
                        document.querySelector('.chart-panel')?.scrollIntoView({
                          behavior: 'instant',
                          block: 'center',
                        });
                      }}
                      aria-label={`查看 ${m.symbol} 行情`}
                    >
                      查看 <ArrowRight size={13} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty" role="status">
              <Search size={24} />
              <strong>没有找到“{query}”</strong>
              <p>试试 BTC、Ethereum 或交易对名称。</p>
              <Button onClick={() => setQuery('')}>清空搜索</Button>
            </div>
          )}
        </div>
        <div className="table-footer">
          <span role="status">显示 {filtered.length} 个交易对</span>
          <span>计价货币：USDT · 数据仅用于工程演示</span>
        </div>
      </section>
      <div className="foundation-note">
        <span>
          <i className="status-dot" /> Exchange Web 基础工程已启动
        </span>
        <Link href="/api/health" target="_blank" rel="noreferrer">
          查看服务状态 <ArrowUpRight size={13} />
        </Link>
      </div>
    </div>
  );
}
