export function getReplayStartDate(tradingDays, selectedDate, resumePausedReplay = false) {
  if (!tradingDays.length) return null
  return resumePausedReplay && tradingDays.includes(selectedDate) ? selectedDate : tradingDays[0]
}

export function getNextReplayDate(tradingDays, currentDate) {
  const index = tradingDays.indexOf(currentDate)
  return index >= 0 && index < tradingDays.length - 1 ? tradingDays[index + 1] : null
}
