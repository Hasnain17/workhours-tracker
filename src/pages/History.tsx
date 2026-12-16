import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { deleteDoc, doc } from 'firebase/firestore'
import { ChevronLeft, ChevronRight, Pencil, Trash2, Eye, EyeOff } from 'lucide-react'
import { db } from '../firebase'
import { addDays, fromKey, monthSummary, round, toKey, weekStart } from '../utils/calc'
import type { Data } from '../main'

const short = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const color = (n: number) => (n >= 0 ? 'text-green-700' : 'text-red-700')
const arrow = 'cursor-pointer rounded-xl border border-slate-300 bg-white p-2.5 shadow-sm hover:bg-slate-100'

export default function History() {
  const { uid, logs } = useOutletContext<Data>()
  const [month, setMonth] = useState(toKey(new Date()).slice(0, 7))
  const [showPay, setShowPay] = useState(false)
  const m = monthSummary(logs, month)
  const first = fromKey(`${month}-01`)
  const move = (step: number) => setMonth(toKey(new Date(first.getFullYear(), first.getMonth() + step, 1)).slice(0, 7))
  const done = m.balance >= 0
  const futureMonth = month > toKey(new Date()).slice(0, 7)
  const thisWeek = toKey(weekStart(new Date()))
  const records = [...m.list].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button className={arrow} aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft size={18} /></button>
        <h2 className="text-lg font-semibold">{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
        <button className={arrow} aria-label="Next month" onClick={() => move(1)}><ChevronRight size={18} /></button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Total hours', `${m.hours} h`, ''],
          ['Monthly target', `${m.target} h`, ''],
          futureMonth ? ['Remaining', '–', ''] : [done ? 'Extra hours' : 'Remaining', `${Math.abs(m.balance)} h`, color(m.balance)],
        ].map(([label, value, style]) => (
          <div key={label} className="card">
            <p className="text-sm text-slate-500">{label}</p>
            <p className={`mt-1 text-2xl font-semibold ${style}`}>{value}</p>
          </div>
        ))}
        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Earnings</p>
            <button className="cursor-pointer rounded-lg p-1 text-blue-700 hover:bg-blue-50" aria-label={showPay ? 'Hide earnings' : 'Show earnings'} onClick={() => setShowPay(!showPay)}>
              {showPay ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="mt-1 text-2xl font-semibold">{showPay ? `${m.earnings} SEK` : '••••'}</p>
        </div>
      </div>

      <p className={`rounded-xl p-3 font-semibold ${futureMonth ? 'bg-slate-200 text-slate-700' : done ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
        {futureMonth ? 'Upcoming month' : done ? 'Target Completed' : 'Target Not Completed'}
      </p>

      <section className="card">
        <h3 className="mb-2 font-semibold">Weekly breakdown</h3>
        <ul className="divide-y divide-slate-100">
          {m.weeks.map(w => {
            const dates = `${short(fromKey(w.start))} – ${short(addDays(fromKey(w.start), 6))}`
            if (w.start > thisWeek) return (
              <li key={w.start} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
                <span className="font-medium">{dates}</span>
                <span className="text-slate-500">Upcoming week{w.hours > 0 && `, ${w.hours} h added`}</span>
              </li>
            )
            return (
              <li key={w.start} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
                <span className="font-medium">{dates}</span>
                <span className="text-slate-600">
                  {w.hours} of {w.target} h <span className={`font-semibold ${color(w.balance)}`}>({w.balance > 0 && '+'}{w.balance})</span>
                </span>
                <span className={`w-full text-xs ${color(w.full - 40)}`}>Full week: {w.full} of 40 h</span>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="card">
        <h3 className="mb-2 font-semibold">Daily records</h3>
        {!records.length && <p className="text-slate-600">No hours this month. <Link className="link" to="/add">Add hours</Link></p>}
        <ul className="divide-y divide-slate-100">
          {records.map(l => (
            <li key={l.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{fromKey(l.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                <p className="text-sm text-slate-500">{round(l.hours)} h{showPay && `, ${l.earnings} SEK at ${l.hourlyRate}/h`}</p>
                {l.notes && <span className="mt-1 inline-block max-w-full break-words rounded-lg bg-slate-100 px-2 py-0.5 text-xs">{l.notes}</span>}
              </div>
              <Link to={`/add/${l.id}`} aria-label="Edit record" className="rounded-lg p-2 text-blue-700 hover:bg-blue-50"><Pencil size={18} /></Link>
              <button aria-label="Delete record" className="cursor-pointer rounded-lg p-2 text-red-700 hover:bg-red-50"
                onClick={() => confirm('Delete this record?') && deleteDoc(doc(db, 'users', uid, 'workLogs', l.id)).catch(e => alert(e.message))}>
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}