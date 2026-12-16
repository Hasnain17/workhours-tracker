import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, PlusCircle, CalendarRange, Settings } from 'lucide-react'
import type { Data } from '../main'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/add', label: 'Add Hours', icon: PlusCircle },
  { to: '/history', label: 'Monthly History', icon: CalendarRange },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function AppLayout({ data }: { data: Data }) {
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen md:pl-60">
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto bg-slate-900 p-2 md:inset-y-0 md:right-auto md:w-60 md:flex-col md:gap-1 md:p-4">
        <p className="mb-4 hidden px-3 text-lg font-semibold text-white md:block">WorkHours Tracker</p>
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end className={({ isActive }) =>
            `flex min-w-20 flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs md:flex-row md:gap-3 md:text-sm ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Icon size={18} aria-hidden />{label}
          </NavLink>
        ))}
      </nav>
      <header className="border-b border-slate-200 bg-white px-5 py-4">
        <h1 className="text-xl font-semibold">{nav.find(n => n.to === pathname)?.label ?? 'Edit Hours'}</h1>
      </header>
      <main className="p-5 pb-28 md:pb-5"><Outlet context={data} /></main>
    </div>
  )
}
