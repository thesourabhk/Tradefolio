# Tradefolio

Tradefolio is a browser-based trading journal for tracking trade results, reviewing performance, and keeping notes about strategy and execution.

## Run the app

The easiest option is to open `Tradefolio.html` in a modern browser. It is the standalone version and requires no installation, dependencies, or build step.

If your browser restricts opening local files, serve the project folder locally:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000/Tradefolio.html>. Stop the server with `Ctrl+C` in the terminal.

## Use the journal

- **Dashboard:** Review the selected month's net P&L, cumulative chart, trade outcomes, and summary statistics.
- **Journal:** Browse trades and filter entries by symbol or journal tags.
- **Analytics:** Review performance metrics, including profit factor and maximum drawdown based on daily closes, and group results by symbol, strategy, mindset, or mistake.
- **Calendar:** Inspect daily results, open a day's trade details, or replay the month's trading days.
- **Add trade:** Record or edit a trade's date, symbol, net P&L, unit, strategy, mindset, mistake, and notes.

Use the month selector to change the reporting period. The report can also be printed from the browser.

## Import trades

Click **Import trades** to load CSV, TSV, or TXT trade data, or an exported Tradefolio JSON backup. Importing replaces the current journal.

For CSV, TSV, and TXT, use three columns in this order: date, symbol, and net P&L. One trade goes on each line:

```csv
Date,Symbol,Net P&L
2026-12-01,XAUUSD,72
2026-12-02,BTCUSD,-34.50
```

Dates must use `YYYY-MM-DD`. Values can have up to two decimal places. Enter net results after fees and do not use thousands separators. Commas, tabs, and semicolons are accepted as separators. Select the unit used for the imported values (USD, INR, CAD, BRL, EUR, GBP, Pips, or Points).

**MT5 HTML reports are not supported by this version.** Export or convert the trades to the three-column format before importing.

## Save and back up data

Trades you add or import are saved in the current browser's local storage. They are not uploaded to a server. Browser storage is specific to that browser and device, so use **Export journal** to download a `journal.json` backup and keep a copy elsewhere.

You can import that JSON backup later using **Import trades**. An import replaces the journal currently open in the app.

The app starts with sample trades when no saved journal is found. Saving a new trade while viewing the sample starts a journal with that trade instead of the sample data.

## Project files

`Tradefolio.html` is the complete, current app. The split-source files are included for development, but are not currently a complete equivalent; use the standalone file to run Tradefolio.

| File | Purpose |
| --- | --- |
| `Tradefolio.html` | Standalone app with markup, styles, and application code |
| `index.html` | Page markup for the split-source version |
| `styles.css` | Styles for the split-source version |
| `app.js` | JavaScript for the split-source version |
| `trades.csv` | Example trade data |
