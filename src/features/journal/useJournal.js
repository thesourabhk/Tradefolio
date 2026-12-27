import { useEffect, useState } from 'react'
import { SAMPLE_TRADES, STORAGE_KEY, UNITS, validateTrades } from '../trades/tradeData.js'

function getInitialJournal() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const { data, unit } = JSON.parse(saved)
      if (validateTrades(data, unit)) return { trades: data, unit, isSample: false }
    }
  } catch {
    // Fall back to the sample journal if browser storage is unavailable or invalid.
  }
  return { trades: SAMPLE_TRADES, unit: 'USD', isSample: true }
}

export function useJournal() {
  const [journal, setJournal] = useState(getInitialJournal)
  const [status, setStatus] = useState(journal.isSample ? 'Sample journal' : 'Saved in this browser')

  useEffect(() => {
    if (journal.isSample) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: journal.trades, unit: journal.unit }))
      setStatus('Saved in this browser')
    } catch {
      setStatus('Browser storage unavailable · export to keep changes')
    }
  }, [journal])

  function replaceJournal(trades, unit, { isSample = false } = {}) {
    if (!UNITS.includes(unit) || !trades.length) throw new Error('A journal needs trades and a valid unit.')
    setJournal({ trades, unit, isSample })
  }

  return { ...journal, status, replaceJournal }
}
