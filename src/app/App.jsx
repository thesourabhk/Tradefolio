import React, { useEffect, useMemo, useState } from 'react'
import AnalyticsView from '../features/analytics/AnalyticsView.jsx'
import CalendarView from '../features/calendar/CalendarView.jsx'
import Dashboard from '../features/dashboard/Dashboard.jsx'
import ImportPanel from '../features/trades/ImportPanel.jsx'
import TradeForm from '../features/trades/TradeForm.jsx'
import JournalView from '../features/journal/JournalView.jsx'
import { getMonthOptions, getMonthTrades } from '../features/trades/tradeData.js'
import { useJournal } from '../features/journal/useJournal.js'

const TABS = ['Dashboard', 'Journal', 'Analytics', 'Calendar']

export default function App() {
  const { trades, unit, isSample, status, replaceJournal } = useJournal()
  const months = useMemo(() => getMonthOptions(trades), [trades])
  const [month, setMonth] = useState(() => months[0] || '')
  const [tab, setTab] = useState(0)
  const [showImport, setShowImport] = useState(false)
  const [showTradeForm, setShowTradeForm] = useState(false)
  const [editingIndex, setEditingIndex] = useState(null)
  const activeMonth = months.includes(month) ? month : months[0] || ''
  const monthlyTrades = useMemo(() => getMonthTrades(trades, activeMonth), [trades, activeMonth])
  useEffect(() => {
    if (activeMonth !== month) setMonth(activeMonth)
  }, [activeMonth, month])

  function chooseTab(nextTab) {
    setTab(nextTab)
    setEditingIndex(null)
    setShowTradeForm(false)
    setShowImport(false)
  }

  function saveTrade(trade, nextUnit) {
    const updated = editingIndex === null
      ? (isSample ? [trade] : [...trades, trade])
      : trades.map((item, index) => index === editingIndex ? trade : item)
    replaceJournal(updated, nextUnit)
    setMonth(trade.d.slice(0, 7))
    setEditingIndex(null)
    setShowTradeForm(false)
    setTab(1)
  }

  function deleteTrade() {
    if (editingIndex === null || trades.length <= 1 || !window.confirm('Delete this trade?')) return
    const updated = trades.filter((_, index) => index !== editingIndex)
    replaceJournal(updated, unit)
    setEditingIndex(null)
    setShowTradeForm(false)
  }

  function importTrades(importedTrades, importedUnit) {
    replaceJournal(importedTrades, importedUnit)
    setMonth(getMonthOptions(importedTrades)[0])
    setTab(0)
    setEditingIndex(null)
    setShowTradeForm(false)
    setShowImport(false)
  }

  function exportJournal() {
    const blob = new Blob([JSON.stringify({ unit, data: trades })], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'journal.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 3000)
  }

  const editingTrade = editingIndex === null ? null : trades[editingIndex]
  const monthTitle = activeMonth
    ? new Date(`${activeMonth}-01T12:00:00`).toLocaleString('en-US', { month: 'long', year: 'numeric' })
    : ''

  return (
    <div className="app-shell">
      <header>
        <strong><em>◢</em> Tradefolio</strong>
        <div>
          <button type="button" onClick={() => { setEditingIndex(null); setShowTradeForm(false); setShowImport((open) => !open) }}>↑ Import trades</button>{' '}
          <button className="primary" type="button" onClick={() => { setShowImport(false); setEditingIndex(null); setShowTradeForm(true) }}>＋ Add trade</button>
        </div>
      </header>
      <nav aria-label="Main navigation">
        {TABS.map((name, index) => (
          <button key={name} type="button" className={tab === index ? 'on' : ''} aria-current={tab === index ? 'page' : undefined} onClick={() => chooseTab(index)}>
            {name}
          </button>
        ))}
      </nav>

      {showTradeForm
        ? <TradeForm
          trade={editingTrade}
          unit={unit}
          isSample={isSample}
          canDelete={editingIndex !== null && !isSample && trades.length > 1}
          onSave={saveTrade}
          onCancel={() => { setEditingIndex(null); setShowTradeForm(false) }}
          onDelete={deleteTrade}
        />
        : null}
      <ImportPanel
        isOpen={showImport}
        isSample={isSample}
        onClose={() => setShowImport(false)}
        onImport={importTrades}
      />

      <section>
        <div><small>{isSample ? 'Sample data · monthly recap' : 'Monthly recap'}</small><h1>{monthTitle}</h1></div>
        <select aria-label="Report month" value={activeMonth} onChange={(event) => setMonth(event.target.value)}>
          {months.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </section>

      {tab === 0 && <main>
        <Dashboard trades={monthlyTrades} unit={unit} month={activeMonth} />
        <CalendarView trades={monthlyTrades} month={activeMonth} unit={unit} />
      </main>}
      {tab === 1 && <main><JournalView trades={trades} onEdit={(index) => { setShowImport(false); setShowTradeForm(true); setEditingIndex(index) }} /></main>}
      {tab === 2 && <main><AnalyticsView trades={monthlyTrades} unit={unit} /></main>}
      {tab === 3 && <main><CalendarView trades={monthlyTrades} month={activeMonth} unit={unit} /></main>}

      <footer>
        <span>{status}</span>
        <button type="button" onClick={exportJournal}>Export journal</button>{' '}
        <button type="button" onClick={() => window.print()}>Print report</button>
      </footer>
    </div>
  )
}
