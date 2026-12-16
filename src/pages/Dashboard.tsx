import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Clock, CalendarDays, Hourglass, CalendarRange } from 'lucide-react'
import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from 'recharts'
import StatCard from '../components/StatCard'
import { TARGET, addDays, monthSummary, round, toKey, total, weekDays, weekStart } from '../utils/calc'
import type { Data } from '../main'

export default function Dashboard() {
  const { logs } = useOutletContext<Data>()
  const [offset, setOffset] = useState(0)
  const today = new Date(), start = addDays(weekStart(today), offset * 7)
  let sum = 0
  const days = weekDays(logs, start).map(d => ({ ...d, total: (sum = round(sum + d.hours)) }))
  const done = sum >= TARGET, left = round(Math.max(TARGET - sum, 0))
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Today's hours" value={`${total(logs.filter(l => l.date === toKey(today)))} h`} icon={Clock} />
        <StatCard label="This week" value={`${weekDays(logs, weekStart(today)).reduce((t, d) => round(t + d.hours), 0)} h`} icon={CalendarDays} />
        <StatCard label="Remaining this week" value={`${round(Math.max(TARGET - total(logs.filter(l => l.date >= toKey(weekStart(today)) && l.date <= toKey(addDays(weekStart(today), 6)))), 0))} h`} icon={Hourglass} />
        <StatCard label="This month" value={`${monthSummary(logs, toKey(today).slice(0, 7)).hours} h`} icon={CalendarRange} />
      </div>
      <section className="card space-y-3">
        <div className="flex justify-between gap-2">
          <button className="link" onClick={() => setOffset(offset - 1)}>Previous</button>
          <h2 className="font-semibold">Week of {toKey(start)}</h2>
          <button className="link" onClick={() => setOffset(offset + 1)}>Next</button>
        </div>
        <p className={`font-medium ${done ? 'text-green-700' : 'text-red-700'}`}>
          {sum} of {TARGET} h. {done ? `Target Completed${sum > TARGET ? ` + ${round(sum - TARGET)} extra hours` : ''}` : `${left} h remaining`}
        </p>
        <progress aria-label="Weekly progress" className={`h-3 w-full ${done ? 'accent-green-600' : 'accent-red-600'}`} max={TARGET} value={Math.min(sum, TARGET)} />
        <div className="h-72">
          <ResponsiveContainer>
            <ComposedChart data={days}>
              <XAxis dataKey="day" /><YAxis width={32} domain={[0, (max: number) => Math.ceil(Math.max(max, TARGET) / 10) * 10]} /><Tooltip /><Legend />
              <ReferenceLine y={TARGET} stroke="#475569" strokeDasharray="4 4" label="40 h target" />
              <Bar dataKey="hours" name="Daily hours" fill={done ? '#16a34a' : '#dc2626'} />
              <Line dataKey="total" name="Week total so far" stroke="#2563eb" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}
