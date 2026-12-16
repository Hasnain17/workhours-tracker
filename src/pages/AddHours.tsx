import { useState, type FormEvent } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { addDoc, collection, doc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { round, toKey, total } from '../utils/calc'
import type { Data } from '../main'
import type { EntryMode } from '../types'

const FAVOURITES = ['Foodora', 'Max'] // add your own workplaces here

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

  // Favourites first, then notes you have used before (newest first)
  const used = [...logs].sort((a, b) => b.date.localeCompare(a.date)).map(l => l.notes?.trim() ?? '')
  const suggestions = [...new Set([...FAVOURITES, ...used])].filter(s => s && s.length <= 30).slice(0, 8)

  function save(e: FormEvent) {
    e.preventDefault()
    const others = logs.filter(l => l.date === date && l.id !== id)
    if (!(r > 0 && r <= 10000 && hours > 0 && total(others) + hours <= 24)) return setError('Enter a valid rate and no more than 24 hours per day.')
    if (others.length && !confirm('This date already has a record. Save as another shift?')) return
    const data = { date, hours, hourlyRate: r, earnings, entryMode: mode, notes: notes.trim() }
    const col = collection(db, 'users', uid, 'workLogs')
    ;(id ? setDoc(doc(col, id), data) : addDoc(col, data)).catch(err => alert('Not saved: ' + err.message))
    go('/history')
  }

  const chip = (on: boolean) => `cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition ${on ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`

  return (
    <form onSubmit={save} className="card mx-auto max-w-xl space-y-5">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {(['hours', 'earnings'] as const).map(m => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => { if (m !== mode) { setMode(m); setAmount('') } }}
            className={`cursor-pointer rounded-lg py-2 text-sm font-semibold ${mode === m ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}>
            {m === 'hours' ? 'Enter hours' : 'Enter earnings'}
          </button>
        ))}
      </div>

      <label className="block text-sm font-medium">Date
        <input className="input" type="date" required value={date} onChange={e => setDate(e.target.value)} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">{mode === 'hours' ? 'Working hours' : 'Earnings (SEK)'}
          <input className="input" type="number" step="any" min="0" required value={amount} onChange={e => setAmount(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">Hourly rate (SEK)
          <input className="input" type="number" step="any" min="1" required value={rate} onChange={e => setRate(e.target.value)} />
        </label>
      </div>

      <p className="rounded-xl bg-blue-50 p-3 font-semibold text-blue-900">
        {mode === 'hours' ? `Earnings: ${earnings || 0} SEK` : `Working hours: ${round(hours) || 0} h`}
      </p>

      <div>
        <p className="mb-2 text-sm font-medium">Quick notes</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map(s => (
            <button key={s} type="button" aria-pressed={notes === s} className={chip(notes === s)} onClick={() => setNotes(notes === s ? '' : s)}>{s}</button>
          ))}
        </div>
      </div>

      <label className="block text-sm font-medium">Notes (optional)
        <textarea className="input" rows={2} maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} />
      </label>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button className="btn w-full">{id ? 'Save changes' : 'Add hours'}</button>
    </form>
  )
}