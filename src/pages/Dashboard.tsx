import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Clock, CalendarDays, Hourglass, CalendarRange, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from 'recharts'
import DayTooltip from '../components/DayTooltip'
import { TARGET, addDays, monthSummary, round, toKey, total, weekDays, weekStart } from '../utils/calc'
import type { Data } from '../main'

const short = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const navButton = 'inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium shadow-sm hover:bg-slate-100'

function DayTick({ x, y, payload }: any) {
  const [weekday, ...date] = String(payload.value).split(' ')
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={11} fill="#475569">
      <tspan x={x} dy={12} fontWeight={600}>{weekday}</tspan>
      <tspan x={x} dy={14}>{date.join(' ')}</tspan>
    </text>
  )
}

export default function Dashboard() {
  const { logs } = useOutletContext<Data>()
  const [offset, setOffset] = useState(0)
  const today = new Date()
  const thisWeek = weekStart(today)
  const start = addDays(thisWeek, offset * 7)
  const end = addDays(start, 6)

  let sum = 0
  const days = weekDays(logs, start).map((d, i) => ({
    day: `${d.day} ${short(addDays(start, i))}`,
    hours: d.hours,
    total: (sum = round(sum + d.hours)),
    shifts: logs.filter(l => l.date === toKey(addDays(start, i))).map(l => ({ id: l.id, hours: l.hours, note: l.notes })),
  }))

  const current = weekDays(logs, thisWeek).reduce((t, d) => round(t + d.hours), 0)
  const done = sum >= TARGET
  const showNext = offset < 0 || logs.some(l => l.date > toKey(end))

  const cards = [
    { label: "Today's hours", value: total(logs.filter(l => l.date === toKey(today))), icon: Clock, style: 'bg-blue-50 text-blue-700' },
    { label: 'This week', value: current, icon: CalendarDays, style: current >= TARGET ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700' },
    { label: 'Remaining this week', value: round(Math.max(TARGET - current, 0)), icon: Hourglass, style: current >= TARGET ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700' },
    { label: 'This month', value: monthSummary(logs, toKey(today).slice(0, 7)).hours, icon: CalendarRange, style: 'bg-blue-50 text-blue-700' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link to="/add" className="btn inline-flex items-center gap-2"><Plus size={18} aria-hidden /> Add hours</Link>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, style }) => (
          <div key={label} className="card">
            <span className={`inline-block rounded-xl p-2 ${style}`}><Icon size={20} aria-hidden /></span>
            <p className="mt-3 text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-semibold tabular-nums">{value} h</p>
          </div>
        ))}
      </div>

      <section className="card space-y-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <button className={`${navButton} justify-self-start`} aria-label="Previous week" onClick={() => setOffset(offset - 1)}>
            <ChevronLeft size={16} aria-hidden /> <span className="hidden sm:inline">Previous</span>
          </button>
          <div className="text-center">
            <h2 className="font-semibold">{short(start)} – {short(end)} {end.getFullYear()}</h2>
            <p className="text-xs text-slate-500">{offset === 0 ? 'Current week' : offset < 0 ? 'Past week' : 'Upcoming week'}</p>
          </div>
          {showNext && (
            <button className={`${navButton} justify-self-end`} aria-label="Next week" onClick={() => setOffset(offset + 1)}>
              <span className="hidden sm:inline">Next</span> <ChevronRight size={16} aria-hidden />
            </button>
          )}
        </div>

        <div>
          <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
            <span className="font-semibold">{sum} of {TARGET} h</span>
            <span className={`font-semibold ${done ? 'text-green-700' : 'text-red-700'}`}>
              {done ? `Target Completed${sum > TARGET ? ` + ${round(sum - TARGET)} extra hours` : ''}` : `${round(TARGET - sum)} h remaining`}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div className={`h-full rounded-full ${done ? 'bg-green-600' : 'bg-red-600'}`} style={{ width: `${Math.min((sum / TARGET) * 100, 100)}%` }} />
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer>
            <ComposedChart data={days} margin={{ top: 20, right: 8 }}>
              <CartesianGrid vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="day" interval={0} height={40} tickLine={false} tick={(p: any) => <DayTick {...p} />} />
              <YAxis width={30} fontSize={11} axisLine={false} tickLine={false} domain={[0, (max: number) => Math.ceil(Math.max(max, TARGET + 5) / 10) * 10]} />
              <Tooltip content={(p: any) => <DayTooltip {...p} />} cursor={{ fill: '#f1f5f9' }} />
              <Legend />
              <ReferenceLine y={TARGET} stroke="#64748b" strokeDasharray="5 5" label={{ value: '40 h target', position: 'insideTopRight', fontSize: 11 }} />
              <Bar dataKey="hours" name="Daily hours" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Line dataKey="total" name="Week total" stroke={done ? '#16a34a' : '#dc2626'} strokeWidth={2} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}