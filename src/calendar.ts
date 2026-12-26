// All dates on the site share the same UTC+8 day boundary, even on the CI runner.
export function dayKey(value: string | Date) {
  return new Date(new Date(value).getTime() + 8 * 3600000).toISOString().slice(0, 10)
}

export function daysEnding(end: string) {
  const last = Date.parse(end)
  return Array.from({ length: 365 }, (_, i) =>
    new Date(last - (364 - i) * 86400000).toISOString().slice(0, 10))
}
