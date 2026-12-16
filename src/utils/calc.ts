import type { WorkLog } from '../types'
export const TARGET = 40
export const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromKey = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const weekStart = (d: Date) => addDays(d, -((d.getDay() + 6) % 7))
export const round = (n: number) => Math.round(n * 100) / 100
export const total = (logs: WorkLog[], f: 'hours' | 'earnings' = 'hours') => round(logs.reduce((t, l) => t + l[f], 0))
export const weekDays = (logs: WorkLog[], start: Date) => Array.from({ length: 7 }, (_, i) => {
  const d = addDays(start, i)
  return { day: d.toLocaleDateString('en-GB', { weekday: 'short' }), hours: total(logs.filter(l => l.date === toKey(d))) }
})
// month = "YYYY-MM". Uses totals, so surplus offsets deficits exactly once.
export function monthSummary(logs: WorkLog[], month: string) {
  const first = fromKey(`${month}-01`)
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const list = logs.filter(l => l.date.startsWith(month))
  const weeks = new Map<string, number>() // Monday -> days of that week inside this month
  for (let i = 0; i < days; i++) {
    const k = toKey(weekStart(addDays(first, i)))
    weeks.set(k, (weeks.get(k) ?? 0) + 1)
  }
  const hours = total(list), target = round(days * TARGET / 7)
  return {
    list, hours, target, balance: round(hours - target), earnings: total(list, 'earnings'),
    weeks: [...weeks].map(([start, n]) => {
      const inMonth = total(list.filter(l => toKey(weekStart(fromKey(l.date))) === start))
      const full = total(logs.filter(l => toKey(weekStart(fromKey(l.date))) === start))
      return { start, full, hours: inMonth, target: round(n * TARGET / 7), balance: round(inMonth - n * TARGET / 7) }
    }),
  }
}
