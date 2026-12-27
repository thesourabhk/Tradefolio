import React from 'react'
import { formatPnl, sumTrades } from '../trades/tradeData.js'

export default function Dashboard({ trades, unit, month }) {
  const wins = trades.filter((trade) => trade.v > 0).length
  const losses = trades.filter((trade) => trade.v < 0).length
  const days = [...new Set(trades.map((trade) => trade.d))].sort()
  const dailyTotals = days.map((date) => sumTrades(trades.filter((trade) => trade.d === date)))
  const sequence = [0]
  dailyTotals.forEach((value) => sequence.push(sequence.at(-1) + value))
  const total = sumTrades(trades)
  const best = Math.max(...trades.map((trade) => trade.v))
  const worst = Math.min(...trades.map((trade) => trade.v))
  const low = Math.min(...sequence)
  const high = Math.max(...sequence)
  const y = (value) => 100 - 90 * (value - low) / (high - low || 1)
  const path = sequence.map((value, index) => `${index * 620 / Math.max(days.length, 1)},${y(value)}`).join(' L')
  const winRate = 100 * wins / trades.length
  const outcomeStop = 100 * (wins + losses) / trades.length
  const title = new Date(`${month}-01T12:00:00`).toLocaleString('en-US', { month: 'long', year: 'numeric' })

  return (
    <>
      <section id="stats">
        {[
          ['Trades', trades.length],
          ['Win rate', `${winRate.toFixed(1)}%`],
          ['Best trade', formatPnl(best)],
          ['Worst trade', formatPnl(worst)],
        ].map(([label, value]) => <div key={label}><small>{label}</small><b>{value}</b></div>)}
      </section>
      <div className="split">
        <article>
          <small>Cumulative net P&amp;L · {unit}</small>
          <h1 className={total > 0 ? 'pos' : total < 0 ? 'neg' : ''}>{formatPnl(total)}</h1>
          <svg viewBox="0 0 620 110" preserveAspectRatio="none" role="img" aria-label="Cumulative profit and loss chart">
            <defs><linearGradient id="chartFill" x2="0" y2="1">
              <stop stopColor={total >= 0 ? '#68e1b4' : '#ff9084'} stopOpacity=".3" />
              <stop offset="1" stopColor={total >= 0 ? '#68e1b4' : '#ff9084'} stopOpacity="0" />
            </linearGradient></defs>
            <path d={`M0 ${y(0)}H620`} stroke="#66758c" strokeDasharray="4 5" />
            <path d={`M${path} L620 110H0Z`} fill="url(#chartFill)" />
            <path d={`M${path}`} fill="none" stroke={total >= 0 ? '#68e1b4' : '#ff9084'} strokeWidth="2.5" />
          </svg>
          <div id="axis"><span>Start · 0</span><span>Trading days</span><span>{days.at(-1)} {title}</span></div>
        </article>
        <article id="ring">
          <small>Trade outcomes</small>
          <div style={{ background: `conic-gradient(#68e1b4 ${winRate}%, #ff9084 0 ${outcomeStop}%, #566379 0)` }}>
            <b>{winRate.toFixed(1)}%</b>
          </div>
          <small>{wins} wins · {losses} losses · {trades.length - wins - losses} flat</small>
        </article>
      </div>
    </>
  )
}
