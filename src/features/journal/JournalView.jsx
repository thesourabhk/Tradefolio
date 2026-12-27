import React, { useMemo, useState } from 'react'
import { formatPnl } from '../trades/tradeData.js'

export default function JournalView({ trades, onEdit }) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => trades
    .map((trade, index) => ({ trade, index }))
    .reverse()
    .filter(({ trade }) => [trade.d, trade.s, trade.strategy, trade.mood, trade.mistake, trade.notes]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase())), [trades, query])

  return (
    <article>
      <section><strong>Trade journal</strong>
        <input aria-label="Filter trades" placeholder="Filter by symbol or tag" value={query} onChange={(event) => setQuery(event.target.value)} />
      </section>
      {filtered.length
        ? filtered.map(({ trade, index }) => (
          <button className="line" key={`${trade.d}-${trade.s}-${index}`} onClick={() => onEdit(index)}>
            <span>{[trade.d, trade.s, trade.strategy, trade.mood, trade.mistake].filter(Boolean).join(' · ')}</span>
            <span className={trade.v > 0 ? 'pos' : trade.v < 0 ? 'neg' : ''}>{formatPnl(trade.v)} ›</span>
          </button>
        ))
        : <p>No matching trades.</p>}
    </article>
  )
}
