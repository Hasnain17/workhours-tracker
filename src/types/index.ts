export type EntryMode = 'hours' | 'earnings'
export interface WorkLog {
  id: string
  date: string // YYYY-MM-DD, local calendar date
  hours: number
  hourlyRate: number
  earnings: number
  entryMode: EntryMode
  notes?: string
}
