export const STORAGE_KEY = 'tradefolio-journal-v2'

export const UNITS = ['USD', 'INR', 'CAD', 'BRL', 'EUR', 'GBP', 'Pips', 'Points']

const sampleResults = [145, -166.8, -61.1, -116.3, 190, 87, -45, 120, 198, -78, 0, 142, -65, 93, 170]
const sampleDays = [2, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23]

export const SAMPLE_TRADES = [
  { d: '2026-12-01', s: 'XAUUSD', v: 7200 },
  { d: '2026-12-01', s: 'XAUUSD', v: 11630 },
  ...sampleResults.map((result, index) => ({
    d: `2026-12-${String(sampleDays[index]).padStart(2, '0')}`,
    s: 'XAUUSD',
    v: Math.round(result * 100),
  })),
].map((trade, index) => ({
  ...trade,
  strategy: ['Breakout', 'Pullback', 'Reversal'][index % 3],
  mood: index % 4 ? 'Calm' : 'Hesitant',
  mistake: trade.v < 0 ? 'Late entry' : '',
  notes: '',
}))

export const JOURNAL_FIELDS = ['strategy', 'mood', 'mistake', 'notes']
const DATE_COLUMNS = ['date', 'time', 'open time', 'close time']
const SYMBOL_COLUMNS = ['symbol', 'instrument']
const PNL_COLUMNS = ['net p&l', 'net pnl', 'p&l', 'pnl', 'profit/loss', 'net profit', 'profit']

export function formatPnl(cents) {
  const amount = cents / 100
  return `${amount > 0 ? '+' : ''}${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

export function sumTrades(trades) {
  return trades.reduce((total, trade) => total + trade.v, 0)
}

export function validateTrades(trades, unit) {
  return UNITS.includes(unit)
    && Array.isArray(trades)
    && trades.length > 0
    && trades.every((trade) => trade
      && typeof trade.s === 'string'
      && /^\d{4}-\d{2}-\d{2}$/.test(trade.d)
      && !Number.isNaN(Date.parse(`${trade.d}T00:00:00Z`))
      && new Date(`${trade.d}T00:00:00Z`).toISOString().startsWith(trade.d)
      && Number.isSafeInteger(trade.v)
      && JOURNAL_FIELDS.every((field) => trade[field] == null || typeof trade[field] === 'string'))
}

export function parseCsvTrades(raw) {
  const trades = []
  const lines = raw.trim().split(/\r?\n/)

  lines.forEach((line, index) => {
    if (!line.trim()) return
    const [date, symbol, amount, ...extra] = line.split(/[,\t;]/).map((part) => part.trim().replace(/^"|"$/g, '').trim())
    if (index === 0 && /^date$/i.test(date)) return

    if (extra.length
      || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || Number.isNaN(Date.parse(`${date}T00:00:00Z`))
      || !new Date(`${date}T00:00:00Z`).toISOString().startsWith(date)
      || !symbol
      || !/^[-+]?\d+(\.\d{1,2})?$/.test(amount)
      || !Number.isSafeInteger(Math.round(Number(amount) * 100))) {
      throw new Error(`Check row ${index + 1}. Use YYYY-MM-DD, symbol and a number with up to two decimal places.`)
    }

    trades.push({
      d: date,
      s: symbol,
      v: Math.round(Number(amount) * 100),
      strategy: '',
      mood: '',
      mistake: '',
      notes: '',
    })
  })

  if (!trades.length) throw new Error('Add at least one trade.')
  return trades
}

export function parseBackup(raw) {
  const backup = JSON.parse(raw)
  if (!validateTrades(backup?.data, backup?.unit)) throw new Error('Invalid backup.')
  return { trades: backup.data, unit: backup.unit }
}

function findSpreadsheetHeader(rows) {
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const headers = rows[rowIndex].map((value) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' '))
    const date = headers.findIndex((value) => DATE_COLUMNS.includes(value))
    const symbol = headers.findIndex((value) => SYMBOL_COLUMNS.includes(value))
    const pnl = headers.findIndex((value) => PNL_COLUMNS.includes(value))
    if (date >= 0 && symbol >= 0 && pnl >= 0) return { rowIndex, date, symbol, pnl }
  }
  return null
}

function toIsoDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10)
  if (typeof value === 'number' && value > 20000 && value < 100000) {
    return new Date(Date.UTC(1899, 11, 30) + value * 86400000).toISOString().slice(0, 10)
  }
  const text = String(value ?? '').trim()
  const match = text.match(/^(\d{4})[./-](\d{2})[./-](\d{2})/)
  if (!match) return ''
  const date = `${match[1]}-${match[2]}-${match[3]}`
  const parsed = new Date(`${date}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date) ? date : ''
}

function toCents(value, rowNumber, source = 'spreadsheet') {
  const text = typeof value === 'number' ? String(value) : String(value ?? '').replace(/[,\s\u00a0]/g, '')
  const amount = Number(text)
  if (!text || !Number.isFinite(amount) || !Number.isSafeInteger(Math.round(amount * 100))) {
    throw new Error(`Check ${source} row ${rowNumber}: profit must be a number.`)
  }
  return Math.round(amount * 100)
}

function createTrade(date, symbol, amount, rowNumber, source = 'spreadsheet') {
  const d = toIsoDate(date)
  const s = String(symbol ?? '').trim()
  if (!d || !s) throw new Error(`Check spreadsheet row ${rowNumber}: date and symbol are required.`)
  return {
    d,
    s,
    v: toCents(amount, rowNumber, source),
    strategy: '',
    mood: '',
    mistake: '',
    notes: '',
  }
}

function parseSpreadsheetSheet(rows, fallbackToColumns = false) {
  const header = findSpreadsheetHeader(rows)
  if (!header && !fallbackToColumns) return null
  const indexes = header || { rowIndex: -1, date: 0, symbol: 1, pnl: 2 }
  const trades = []

  for (let index = indexes.rowIndex + 1; index < rows.length; index++) {
    const row = rows[index]
    const section = row.map((value) => String(value ?? '').trim()).filter(Boolean).join(' ')
    if (index > indexes.rowIndex && /^(open positions|orders|deals|orders history|deals history)\b/i.test(section)) break
    if (!row.some((value) => value != null && String(value).trim())) continue

    const date = toIsoDate(row[indexes.date])
    if (!date) continue
    trades.push(createTrade(date, row[indexes.symbol], row[indexes.pnl], index + 1))
  }

  if (!trades.length) {
    if (header) throw new Error('No trade rows were found under the spreadsheet date, symbol, and P&L columns.')
    return null
  }
  return trades
}

export function parseSpreadsheetWorkbook(sheets) {
  if (!Array.isArray(sheets) || !sheets.length) throw new Error('The XLSX file contains no worksheets.')
  for (const sheet of sheets) {
    const trades = parseSpreadsheetSheet(sheet.data)
    if (trades) return trades
  }
  const firstSheet = sheets[0]
  const trades = parseSpreadsheetSheet(firstSheet.data, true)
  if (!trades) throw new Error('Could not find trade rows. Use date, symbol, and net P&L columns.')
  return trades
}

export function looksLikeHtmlReport(content) {
  return /<!doctype\s+html|<html[\s>]/i.test(content)
}

export function parseMt5HtmlReport(content) {
  const document = new DOMParser().parseFromString(content, 'text/html')
  const tables = [...document.querySelectorAll('table')]
  let trades = []

  for (const table of tables) {
    const rows = [...table.querySelectorAll('tr')]
    const headerIndex = rows.findIndex((row) => {
      const labels = [...row.cells].map((cell) => cell.textContent.trim().toLowerCase())
      return labels.includes('commission') && labels.includes('profit') && labels.includes('symbol')
    })
    if (headerIndex < 0) continue

    for (let index = headerIndex + 1; index < rows.length; index++) {
      const cells = [...rows[index].cells]
      const rowText = rows[index].textContent.trim()
      if (/^(open positions|orders|deals|orders history|deals history)\b/i.test(rowText)) break
      if (cells.length < 4) continue

      const date = toIsoDate(cells[0].textContent)
      const symbol = cells[2].textContent.trim()
      if (!date || !symbol) continue
      const profit = cells[cells.length - 1].textContent
      trades.push(createTrade(date, symbol, profit, index + 1, 'HTML report'))
    }
    if (trades.length) break
  }

  if (!trades.length) {
    throw new Error('No closed MT5 positions were found. Choose an MT5 account history report.')
  }

  const accountCurrency = document.body.textContent.match(
    /Account:\s*[\s\S]{0,100}?\((USD|INR|CAD|BRL|EUR|GBP)\b/i,
  )?.[1]?.toUpperCase()
  return { trades, unit: accountCurrency || null }
}

export function formatTradesAsCsv(trades) {
  return [
    'Date,Symbol,Net P&L',
    ...trades.map((trade) => `${trade.d},${trade.s},${(trade.v / 100).toFixed(2)}`),
  ].join('\n')
}

export function getMonthOptions(trades) {
  return [...new Set(trades.map((trade) => trade.d.slice(0, 7)))].sort().reverse()
}

export function getMonthTrades(trades, month) {
  return trades.filter((trade) => trade.d.startsWith(month))
}
