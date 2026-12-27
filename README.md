# Tradefolio

Tradefolio is a lightweight, browser-based trading journal recap. It summarizes imported trade results by month and day, with a cumulative P&L chart and a replay of daily results.

## Run Tradefolio

No installation, dependencies, or build step are required.

### Open the standalone version

Open `Tradefolio.html` in a modern web browser. It includes the HTML, styles, and application code in one file.

### Open the split-source version

Open `index.html` in a browser. Keep `index.html`, `styles.css`, and `app.js` together in the same folder.

If your browser restricts local files, run a local server from the project folder:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000/>. Press `Ctrl+C` in the terminal to stop the server.

## Import trades

1. Click **Import trades**.
2. Choose a supported file, or paste trade data into the text area.
3. Select the reporting unit if needed.
4. Click **Generate report**.

Tradefolio accepts:

- **CSV, TSV, or TXT** files containing date, symbol, and net P&L.
- **MT5 HTML trade-history reports** (`.html` or `.htm`) with a closed-trades table.

### CSV, TSV, and TXT format

Use one trade per line, with three columns in this order:

```csv
Date,Symbol,Net P&L
2026-12-01,XAUUSD,72
2026-12-02,BTCUSD,-34.50
```

Dates must use `YYYY-MM-DD`. P&L values can have up to two decimal places; enter net results after fees and do not include thousands separators. Commas, tabs, and semicolons are accepted as column separators.

### MT5 HTML reports

Select an MT5 HTML report directly. Tradefolio supports UTF-8 and UTF-16 files and looks for a table with a `Commission` header. It reads trade dates, symbols, and profit values from that table, and detects USD, INR, EUR, or GBP from the account details when available.

This parser targets the MT5 report layout; it is not a general-purpose HTML or broker-report importer. If the report cannot be recognized, export or convert the trades to the three-column format above.

## Report features

- Monthly P&L and cumulative chart
- Trade count, win rate, best trade, and worst trade
- Calendar view with daily results
- Per-day trade details and month-to-date P&L
- Replay of the month, plus browser printing

The included `trades.csv` is sample data. Imported data is processed in the browser and is not uploaded to a server.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure for the split-source version |
| `styles.css` | Page styling |
| `app.js` | Import, parsing, calculations, and interactions |
| `Tradefolio.html` | Standalone version with styles and JavaScript embedded |
| `trades.csv` | Sample trade data |
