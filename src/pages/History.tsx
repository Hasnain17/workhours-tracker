import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { deleteDoc, doc } from 'firebase/firestore'
import { db } from '../firebase'
import { monthSummary, round, toKey } from '../utils/calc'
import type { Data } from '../main'

export default function History() {
  const { uid, logs } = useOutletContext<Data>()
  const [month, setMonth] = useState(toKey(new Date()).slice(0, 7))
  const m = monthSummary(logs, month)
  const color = (n: number) => (n >= 0 ? 'text-green-700' : 'text-red-700')
  return (
    <div className="space-y-4">
      <label className="block max-w-xs">Month<input type="month" className="input" value={month} onChange={e => e.target.value && setMonth(e.target.value)} /></label>
      <div className="card">
        <p>Total: {m.hours} h. Target: {m.target} h. Earnings: {m.earnings} SEK.</p>
        <p className={`font-semibold ${color(m.balance)}`}>{m.balance >= 0 ? `Target Completed, ${m.balance} h extra` : `Target Not Completed, ${-m.balance} h remaining`}</p>
      </div>
      <div className="card overflow-x-auto">
        <h2 className="font-semibold">Weekly breakdown</h2>
        <table className="w-full text-left text-sm">
          <thead><tr><th>Week of</th><th>In month</th><th>Target</th><th>Balance</th><th>Full week</th></tr></thead>
          <tbody>{m.weeks.map(w => (
            <tr key={w.start}><td className="py-1">{w.start}</td><td>{w.hours}</td><td>{w.target}</td><td className={color(w.balance)}>{w.balance > 0 && '+'}{w.balance}</td><td className={color(w.full - 40)}>{w.full}/40</td></tr>
          ))}</tbody>
        </table>
      </div>
      <ul className="card divide-y divide-slate-200">
        {!m.list.length && <li>No hours this month. <Link className="link" to="/add">Add hours</Link></li>}
        {[...m.list].sort((a, b) => a.date.localeCompare(b.date)).map(l => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>{l.date}: {round(l.hours)} h, {l.earnings} SEK ({l.hourlyRate}/h) {l.notes}</span>
            <span className="flex gap-3">
              <Link className="link" to={`/add/${l.id}`}>Edit</Link>
              <button className="text-red-700 underline" onClick={() => confirm('Delete this record?') && deleteDoc(doc(db, 'users', uid, 'workLogs', l.id)).catch(e => alert(e.message))}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
