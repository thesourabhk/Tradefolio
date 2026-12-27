# Tradefolio

Tradefolio is a React-based trading journal for tracking trade results, reviewing performance, and recording strategy and execution notes.

## Requirements

- Node.js 18 or later
- npm (included with Node.js)

## Run locally

From the project directory:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (usually <http://localhost:5173/>). Stop the development server with `Ctrl+C`.

To create and preview a production build:

```powershell
npm run build
npm run preview
```

The compiled static site is written to `dist/`.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys the app when changes are pushed to `main`.

In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The workflow will publish the app at <https://thesourabhk.github.io/Tradefolio/> after it completes.

## Journal features

- Dashboard with monthly net P&L, cumulative chart, win rate, and trade summaries
- Searchable journal with strategy, mindset, mistake, and notes fields
- Analytics grouped by symbol, strategy, mindset, and mistake
- Calendar with daily results, trade details, and monthly replay
- Manual trade entry, editing, and deletion
- Browser printing and JSON journal backups

The app stores journal entries in the current browser's local storage; it does not upload them to a server. Use **Export journal** to save a portable `journal.json` backup.

## Import trades

Choose **Import trades** to import CSV, TSV, or TXT trade data, XLSX spreadsheets, MT5 HTML account-history reports, or a previously exported Tradefolio JSON backup. Importing replaces the current journal. MT5 HTML and XLSX files are converted to the app's three-column format when selected.

Tabular imports use three columns in this order: date, symbol, and net P&L. Add one trade per line:

```csv
Date,Symbol,Net P&L
2026-12-01,XAUUSD,72
2026-12-02,BTCUSD,-34.50
```

Dates must use `YYYY-MM-DD`; P&L values may have up to two decimal places. Enter net results after fees without thousands separators. Commas, tabs, and semicolons are accepted as separators. Select the unit used for the imported values (USD, INR, CAD, BRL, EUR, GBP, Pips, or Points). XLSX imports map columns by common headings such as `Date`, `Symbol`, and `Net P&L` (or MT5 `Time`, `Symbol`, and `Profit`). HTML import reads closed positions from an MT5 account-history report and detects the account currency when available.

## Project structure

`Tradefolio.html` is a compatibility redirect to the React app entry point.

| Path | Purpose |
| --- | --- |
| `src/app/` | App shell, navigation, and shared page state |
| `src/features/dashboard/` | Monthly summary and cumulative P&L chart |
| `src/features/journal/` | Journal list and browser-persisted journal state |
| `src/features/analytics/` | Performance metrics and grouped results |
| `src/features/calendar/` | Monthly calendar, daily details, and replay |
| `src/features/trades/` | Trade form, import UI, and trade data helpers |
| `src/main.jsx` | React application entry point |
| `src/styles.css` | Global application styles |
| `tests/` | Trade import and backup validation tests |
| `index.html` | Vite HTML entry point |
| `Tradefolio.html` | Compatibility redirect to `index.html` |
| `examples/trades.csv` | Example trade data |
| `.github/workflows/deploy.yml` | GitHub Pages deployment workflow |
