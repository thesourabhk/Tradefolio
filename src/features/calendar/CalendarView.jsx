import React, { useEffect, useMemo, useState } from 'react'
import { formatPnl, sumTrades } from '../trades/tradeData.js'
import { getNextReplayDate, getReplayStartDate } from './replay.js'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function CalendarView({ trades, month, unit }) {
  const [selectedDate, setSelectedDate] = useState('')
  const [playing, setPlaying] = useState(false)
  const [replayPosition, setReplayPosition] = useState(-1)
  const year = Number(month.slice(0, 4))
  const monthNumber = Number(month.slice(5, 7))
  const numberOfDays = new Date(year, monthNumber, 0).getDate()
  const firstWeekday = (new Date(`${month}-01T12:00:00`).getDay() + 6) % 7
  const tradingDays = useMemo(() => [...new Set(trades.map((trade) => trade.d))].sort(), [trades])
  const monthToDate = new Map()
  let runningTotal = 0
  tradingDays.forEach((date) => {
    runningTotal += sumTrades(trades.filter((trade) => trade.d === date))
    monthToDate.set(date, runningTotal)
  })

  useEffect(() => {
    setSelectedDate(tradingDays.at(-1) || '')
    setPlaying(false)
    setReplayPosition(-1)
  }, [month, tradingDays])

  useEffect(() => {
    if (!playing) return undefined
    const timer = window.setInterval(() => {
      const nextDate = getNextReplayDate(tradingDays, selectedDate)
      if (!nextDate) {
        setPlaying(false)
        return
      }
      setSelectedDate(nextDate)
      const nextPosition = tradingDays.indexOf(nextDate)
      setReplayPosition(nextPosition)
      if (nextPosition === tradingDays.length - 1) setPlaying(false)
    }, 1600)
    return () => window.clearInterval(timer)
  }, [playing, selectedDate, tradingDays])

  const selectedTrades = trades.filter((trade) => trade.d === selectedDate)
  const dailyNet = sumTrades(selectedTrades)
  function toggleReplay() {
    if (playing) {
      setPlaying(false)
      return
    }
    const isPausedReplay = replayPosition >= 0 && replayPosition < tradingDays.length - 1
    const startDate = getReplayStartDate(tradingDays, selectedDate, isPausedReplay)
    if (!startDate) return
    setSelectedDate(startDate)
    setReplayPosition(tradingDays.indexOf(startDate))
    setPlaying(true)
  }

  const cells = [
    ...WEEKDAYS.map((day) => <small key={`weekday-${day}`}>{day}</small>),
    ...Array.from({ length: firstWeekday }, (_, index) => <span key={`empty-${index}`} />),
    ...Array.from({ length: numberOfDays }, (_, index) => {
      const date = `${month}-${String(index + 1).padStart(2, '0')}`
      const dayTrades = trades.filter((trade) => trade.d === date)
      const net = sumTrades(dayTrades)
      return (
        <button
          key={date}
          type="button"
          disabled={!dayTrades.length}
          className={`${net > 0 ? 'pos' : net < 0 ? 'neg' : ''}${date === selectedDate ? ' active' : ''}`}
          title={`${formatPnl(net)} ${unit}`}
          onClick={() => { setPlaying(false); setReplayPosition(-1); setSelectedDate(date) }}
        >
          <span>{index + 1}</span>
          {dayTrades.length ? (formatPnl(net).length > 6
            ? Intl.NumberFormat('en', { notation: 'compact', signDisplay: 'exceptZero', maximumSignificantDigits: 2 }).format(net / 100)
            : formatPnl(net)) : null}
        </button>
      )
    }),
  ]

  return (
    <>
      <section><strong>Daily results</strong>
        <button id="play" type="button" onClick={toggleReplay} disabled={!tradingDays.length}>
          {playing ? 'Ⅱ Pause' : '▶ Replay month'}
        </button>
      </section>
      <div id="grid">{cells}</div>
      <article id="detail">
        {selectedDate
          ? <>
            <small>{selectedDate} · {selectedTrades.length} trades</small>
            <p>Day net <span className={dailyNet > 0 ? 'pos' : dailyNet < 0 ? 'neg' : ''}>{formatPnl(dailyNet)} {unit}</span>
              &nbsp; · &nbsp; Month to date {formatPnl(monthToDate.get(selectedDate) || 0)}</p>
            {selectedTrades.map((trade, index) => <div key={`${trade.s}-${index}`}>
              <span>{trade.s}</span>
              <span className={trade.v > 0 ? 'pos' : trade.v < 0 ? 'neg' : ''}>{formatPnl(trade.v)}</span>
            </div>)}
          </>
          : <p>No trades for this month.</p>}
      </article>
    </>
  )
}
