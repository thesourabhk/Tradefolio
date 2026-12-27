import React from 'react'
import { formatPnl, sumTrades } from '../trades/tradeData.js'

export default function AnalyticsView({ trades, unit }) {
  const daily = [...new Set(trades.map((trade) => trade.d))]
    .sort()
    .map((date) => sumTrades(trades.filter((trade) => trade.d === date)))
  let peak = 0
  let drawdown = 0
  let cumulative = 0
  daily.forEach((value) => {
    cumulative += value
    peak = Math.max(peak, cumulative)
    drawdown = Math.max(drawdown, peak - cumulative)
  })
  const grossProfit = sumTrades(trades.filter((trade) => trade.v > 0))
  const grossLoss = -sumTrades(trades.filter((trade) => trade.v < 0))
  const groups = [
    ['s', 'Symbol'],
    ['strategy', 'Strategy'],
    ['mood', 'Mindset'],
    ['mistake', 'Mistake'],
  ]

  function groupTotals(field) {
    const totals = new Map()
    trades.forEach((trade) => {
      if (trade[field]) totals.set(trade[field], (totals.get(trade[field]) || 0) + trade.v)
    })
    return [...totals].sort((a, b) => b[1] - a[1])
  }

  return (
    <div className="analytics-grid">
      <article>
        <strong>Performance · {unit}</strong>
        {[
          ['Profit factor', grossLoss ? (grossProfit / grossLoss).toFixed(2) : '—'],
          ['Max drawdown (daily closes)', formatPnl(-drawdown)],
          ['Average per trade', formatPnl(sumTrades(trades) / trades.length)],
          ['Gross profit', formatPnl(grossProfit)],
          ['Gross loss', formatPnl(-grossLoss)],
        ].map(([label, value]) => <div className="line" key={label}><span>{label}</span><span>{value}</span></div>)}
      </article>
      {groups.map(([field, label]) => {
        const totals = groupTotals(field)
        if (!totals.length) return null
        return <article key={field}>
          <strong>{label} · net P&amp;L</strong>
          {totals.map(([name, value]) => <div className="line" key={name}><span>{name}</span><span>{formatPnl(value)}</span></div>)}
        </article>
      })}
    </div>
  )
}
