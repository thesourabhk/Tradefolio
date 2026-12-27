import React, { useState } from 'react'
import readExcelFile from 'read-excel-file/browser'
import {
  formatTradesAsCsv,
  looksLikeHtmlReport,
  parseBackup,
  parseCsvTrades,
  parseMt5HtmlReport,
  parseSpreadsheetWorkbook,
  UNITS,
} from './tradeData.js'

async function readImportFile(file, currentUnit) {
  const extension = file.name.toLowerCase().split('.').pop()
  if (extension === 'xlsx') {
    const trades = parseSpreadsheetWorkbook(await readExcelFile(file))
    return { rows: formatTradesAsCsv(trades), unit: currentUnit }
  }
  if (extension === 'json') return { rows: await file.text(), unit: currentUnit }

  const bytes = new Uint8Array(await file.arrayBuffer())
  let encoding = bytes[0] === 255 && bytes[1] === 254
    ? 'utf-16le'
    : bytes[0] === 254 && bytes[1] === 255
      ? 'utf-16be'
      : 'utf-8'
  if (encoding === 'utf-8' && bytes[1] === 0 && bytes[3] === 0) encoding = 'utf-16le'
  const content = new TextDecoder(encoding).decode(bytes)
  if (extension === 'html' || extension === 'htm' || looksLikeHtmlReport(content)) {
    const report = parseMt5HtmlReport(content)
    return { rows: formatTradesAsCsv(report.trades), unit: report.unit || currentUnit }
  }
  return { rows: content, unit: currentUnit }
}

export default function ImportPanel({ isOpen, isSample, onClose, onImport }) {
  const [rows, setRows] = useState('')
  const [unit, setUnit] = useState('USD')
  const [error, setError] = useState('')

  async function loadFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setError('')
      const imported = await readImportFile(file, unit)
      setRows(imported.rows)
      setUnit(imported.unit)
    } catch (reason) {
      setError(reason.message || 'Could not read the selected file.')
    }
  }

  function submit(event) {
    event.preventDefault()
    try {
      setError('')
      const content = rows.trim()
      const imported = content.startsWith('{')
        ? parseBackup(content)
        : looksLikeHtmlReport(content)
          ? parseMt5HtmlReport(content)
          : { trades: parseCsvTrades(content), unit }
      if (!isSample && !window.confirm('Replace all saved trades with this import?')) return
      onImport(imported.trades, imported.unit || unit)
      setRows('')
      onClose()
    } catch (reason) {
      setError(reason.message || 'Could not import these trades.')
    }
  }

  if (!isOpen) return null

  return (
    <article id="editor">
      <form onSubmit={submit}>
        <p>Import replaces the current journal. Paste three columns or load a CSV, TSV, TXT, XLSX, MT5 HTML report, or exported JSON backup. Enter net results after fees, without thousands separators.</p>
        <input type="file" accept=".csv,.tsv,.txt,.json,.xlsx,.html,.htm" onChange={loadFile} />
        <textarea
          aria-label="Trade data"
          value={rows}
          onChange={(event) => setRows(event.target.value)}
          placeholder={'Date,Symbol,Net P&L\n2026-12-01,XAUUSD,72\n2026-12-02,BTCUSD,-34.50'}
        />
        <select aria-label="Import unit" value={unit} onChange={(event) => setUnit(event.target.value)}>
          {UNITS.map((option) => <option key={option}>{option}</option>)}
        </select>{' '}
        <button className="primary" type="submit">Generate report</button>{' '}
        <button type="button" onClick={onClose}>Cancel</button>
        <p id="err" role="alert">{error}</p>
      </form>
    </article>
  )
}
