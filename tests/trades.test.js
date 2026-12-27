import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatTradesAsCsv,
  parseBackup,
  parseCsvTrades,
  parseSpreadsheetWorkbook,
  validateTrades,
} from '../src/features/trades/tradeData.js'
import { getNextReplayDate, getReplayStartDate } from '../src/features/calendar/replay.js'

test('parses CSV trade rows and skips the header', () => {
  const trades = parseCsvTrades('Date,Symbol,Net P&L\n2026-12-01,XAUUSD,72\n2026-12-02,BTCUSD,-34.50')

  assert.deepEqual(trades.map(({ d, s, v }) => [d, s, v]), [
    ['2026-12-01', 'XAUUSD', 7200],
    ['2026-12-02', 'BTCUSD', -3450],
  ])
})

test('accepts tab-separated rows with a zero result', () => {
  const trades = parseCsvTrades('2026-12-01\tXAUUSD\t0')
  assert.equal(trades[0].v, 0)
})

test('rejects invalid dates and P&L precision', () => {
  assert.throws(() => parseCsvTrades('2026-02-30,XAUUSD,1'), /Check row 1/)
  assert.throws(() => parseCsvTrades('2026-12-01,XAUUSD,1.001'), /Check row 1/)
})

test('validates and reads a Tradefolio JSON backup', () => {
  const data = [{ d: '2026-12-01', s: 'XAUUSD', v: 7200, strategy: 'Breakout' }]
  const restored = parseBackup(JSON.stringify({ unit: 'USD', data }))

  assert.deepEqual(restored, { trades: data, unit: 'USD' })
  assert.equal(validateTrades(data, 'INVALID'), false)
  assert.throws(() => parseBackup('{"unit":"USD","data":[]}'), /Invalid backup/)
})

test('imports XLSX-shaped data by headings regardless of column order', () => {
  const trades = parseSpreadsheetWorkbook([{
    sheet: 'History',
    data: [
      ['Time', 'Position', 'Symbol', 'Type', 'Profit'],
      ['2026.11.19 01:58:08', 1234, 'XAUUSD', 'buy', 14.25],
      ['2026.11.20 03:12:00', 1235, 'BTCUSD', 'sell', -9.5],
    ],
  }])

  assert.deepEqual(trades.map(({ d, s, v }) => [d, s, v]), [
    ['2026-11-19', 'XAUUSD', 1425],
    ['2026-11-20', 'BTCUSD', -950],
  ])
  assert.equal(formatTradesAsCsv(trades), 'Date,Symbol,Net P&L\n2026-11-19,XAUUSD,14.25\n2026-11-20,BTCUSD,-9.50')
})

test('skips empty spreadsheet rows and reports invalid profit in a dated row', () => {
  const sheets = [{
    sheet: 'Trades',
    data: [
      ['Date', 'Symbol', 'Net P&L'],
      [new Date('2026-12-01T00:00:00.000Z'), 'XAUUSD', 72],
      [],
    ],
  }]
  assert.equal(parseSpreadsheetWorkbook(sheets)[0].v, 7200)
  assert.throws(() => parseSpreadsheetWorkbook([{
    sheet: 'Trades',
    data: [['Date', 'Symbol', 'Net P&L'], ['2026-12-01', 'XAUUSD', 'n/a']],
  }]), /profit must be a number/)
})

test('replay starts at the first day when already on the last day', () => {
  const days = ['2026-12-01', '2026-12-03', '2026-12-08']
  assert.equal(getReplayStartDate(days, '2026-12-08'), '2026-12-01')
  assert.equal(getReplayStartDate(days, '2026-12-03'), '2026-12-01')
  assert.equal(getReplayStartDate(days, '2026-12-03', true), '2026-12-03')
  assert.equal(getReplayStartDate([], ''), null)
})

test('replay advances through trading days and stops at the last one', () => {
  const days = ['2026-12-01', '2026-12-03', '2026-12-08']
  assert.equal(getNextReplayDate(days, '2026-12-01'), '2026-12-03')
  assert.equal(getNextReplayDate(days, '2026-12-08'), null)
})
