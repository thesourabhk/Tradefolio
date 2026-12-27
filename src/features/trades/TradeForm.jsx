import React, { useEffect, useState } from 'react'
import { UNITS } from './tradeData.js'

const EMPTY_TRADE = { d: '', s: '', v: '', strategy: '', mood: '', mistake: '', notes: '' }

export default function TradeForm({ trade, unit, isSample, canDelete, onSave, onCancel, onDelete }) {
  const [form, setForm] = useState(EMPTY_TRADE)

  useEffect(() => {
    setForm(trade
      ? { ...EMPTY_TRADE, ...trade, v: trade.v / 100 }
      : { ...EMPTY_TRADE, d: new Date().toISOString().slice(0, 10) })
  }, [trade])

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function submit(event) {
    event.preventDefault()
    const symbol = form.s.trim().toUpperCase()
    const cents = Math.round(Number(form.v) * 100)
    if (!symbol || !Number.isSafeInteger(cents)) return
    onSave({
      ...form,
      d: form.d,
      s: symbol,
      v: cents,
      strategy: form.strategy.trim(),
      mood: form.mood.trim(),
      mistake: form.mistake.trim(),
      notes: form.notes.trim(),
    }, form.unit || unit)
  }

  return (
    <article id="entry">
      <form onSubmit={submit}>
        <section>
          <label>Date<input required type="date" name="d" value={form.d} onChange={update} /></label>
          <label>Symbol<input required maxLength={32} name="s" value={form.s} onChange={update} /></label>
          <label>Net P&amp;L<input required type="number" step="0.01" name="v" value={form.v} onChange={update} /></label>
          <label>Unit<select name="unit" value={form.unit || unit} disabled={!isSample} onChange={update}>
            {UNITS.map((option) => <option key={option}>{option}</option>)}
          </select></label>
        </section>
        <section>
          <label>Strategy<input name="strategy" placeholder="Breakout" value={form.strategy} onChange={update} /></label>
          <label>Mindset<input name="mood" placeholder="Calm" value={form.mood} onChange={update} /></label>
          <label>Mistake<input name="mistake" placeholder="Late entry" value={form.mistake} onChange={update} /></label>
        </section>
        <label className="notes-label">Trade notes<textarea id="notes" name="notes" value={form.notes} onChange={update} /></label>
        <button className="primary" type="submit">Save trade</button>{' '}
        <button type="button" onClick={onCancel}>Cancel</button>{' '}
        {canDelete && <button type="button" onClick={onDelete}>Delete trade</button>}
        <p>{isSample
          ? (trade ? 'Editing a sample keeps the sample journal.' : 'Saving starts your journal without the sample trades.')
          : 'Enter net results after fees.'}</p>
      </form>
    </article>
  )
}
