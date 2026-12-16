import { round } from '../utils/calc'

export default function DayTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const { day, hours, total, shifts } = payload[0].payload
  const many = shifts.length > 1

  return (
    <div className="w-56 rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-lg">
      <p className="font-semibold text-slate-900">{day}</p>
      <div className="mt-2 flex justify-between text-slate-600">
        <span>Daily hours</span><span className="font-semibold text-blue-700">{hours} h</span>
      </div>
      <div className="flex justify-between text-slate-600">
        <span>Week total</span><span className="font-semibold text-slate-900">{total} h</span>
      </div>

      {many && (
        <div className="mt-2 border-t border-slate-200 pt-2">
          <p className="mb-1 font-medium text-slate-900">Multiple shifts:</p>
          {shifts.map((s: any, i: number) => (
            <div key={s.id} className="mb-1 flex justify-between gap-3 rounded-lg bg-slate-100 px-2 py-1">
              <span className="break-words">{s.note || `Shift ${i + 1}`}</span>
              <span className="whitespace-nowrap text-slate-600">{round(s.hours)} h</span>
            </div>
          ))}
        </div>
      )}

      {!many && shifts[0]?.note && (
        <p className="mt-2 break-words border-t border-slate-200 pt-2 text-slate-700">{shifts[0].note}</p>
      )}
    </div>
  )
}