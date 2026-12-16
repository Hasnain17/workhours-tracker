import { useState, type FormEvent } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { addDoc, collection, doc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { round, toKey, total } from '../utils/calc'
import type { Data } from '../main'
import type { EntryMode } from '../types'

export default function AddHours() {
  const { id } = useParams()
  return <EntryForm key={id ?? 'new'} id={id} />
}
function EntryForm({ id }: { id?: string }) {
  const { uid, logs, rate: defaultRate } = useOutletContext<Data>()
  const old = logs.find(l => l.id === id)
  const go = useNavigate()
  const [date, setDate] = useState(old?.date ?? toKey(new Date()))
  const [mode, setMode] = useState<EntryMode>(old?.entryMode ?? 'hours')
  const [amount, setAmount] = useState(String(old ? (old.entryMode === 'hours' ? old.hours : old.earnings) : ''))
  const [rate, setRate] = useState(String(old?.hourlyRate ?? defaultRate))
  const [notes, setNotes] = useState(old?.notes ?? '')
  const [error, setError] = useState('')
  const n = Number(amount), r = Number(rate)
  const hours = mode === 'hours' ? n : r > 0 ? Math.round(n / r * 10000) / 10000 : 0
  const earnings = mode === 'earnings' ? n : round(n * r)
  function save(e: FormEvent) {
    e.preventDefault()
    const others = logs.filter(l => l.date === date && l.id !== id)
    if (!(r > 0 && r <= 10000 && hours > 0 && total(others) + hours <= 24)) return setError('Enter a positive rate (max 10000) and no more than 24 hours per day.')
    if (others.length && !confirm('This date already has a record. Save as another shift?')) return
    const data = { date, hours, hourlyRate: r, earnings, entryMode: mode, notes: notes.trim() }
    const col = collection(db, 'users', uid, 'workLogs')
    // Not awaited: Firestore updates the screen at once and syncs in the background
    ;(id ? setDoc(doc(col, id), data) : addDoc(col, data)).catch(err => alert('Not saved: ' + err.message))
    go('/history')
  }
  return (
    <form onSubmit={save} className="card max-w-md space-y-3">
      <label className="block">Date<input className="input" type="date" required value={date} onChange={e => setDate(e.target.value)} /></label>
      <label className="block">Entry option<select className="input" value={mode} onChange={e => { setMode(e.target.value as EntryMode); setAmount('') }}><option value="hours">Enter hours</option><option value="earnings">Enter earnings</option></select></label>
      <label className="block">{mode === 'hours' ? 'Working hours' : 'Earnings (SEK)'}<input className="input" type="number" step="any" min="0" required value={amount} onChange={e => setAmount(e.target.value)} /></label>
      <label className="block">Hourly rate (SEK)<input className="input" type="number" step="any" min="1" required value={rate} onChange={e => setRate(e.target.value)} /></label>
      <p className="font-medium">{mode === 'hours' ? `Earnings: ${earnings || 0} SEK` : `Working hours: ${round(hours) || 0}`}</p>
      <label className="block">Notes (optional)<textarea className="input" maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} /></label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="btn">{id ? 'Save changes' : 'Add hours'}</button>
    </form>
  )
}
