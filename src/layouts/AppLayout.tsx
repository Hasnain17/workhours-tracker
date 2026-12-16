import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, PlusCircle, CalendarRange, Settings, Clock, LogOut } from 'lucide-react'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import type { Data } from '../main'

const nav = [
  { to: '/', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { to: '/add', label: 'Add Hours', short: 'Add', icon: PlusCircle },
  { to: '/history', label: 'Monthly History', short: 'History', icon: CalendarRange },
  { to: '/settings', label: 'Settings', short: 'Settings', icon: Settings },
]

export default function AppLayout({ data }: { data: Data }) {
  const { pathname } = useLocation()
  const title = nav.find(n => n.to === pathname)?.label ?? 'Edit Hours'
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="min-h-screen md:pl-64">
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 gap-1 bg-slate-900 p-2 md:inset-y-0 md:right-auto md:flex md:w-64 md:flex-col md:p-4">
        <div className="mb-6 hidden items-center gap-3 px-2 text-white md:flex">
          <span className="rounded-xl bg-blue-600 p-2"><Clock size={20} aria-hidden /></span>
          <span className="font-semibold">WorkHours Tracker</span>
        </div>

        {nav.map(({ to, label, short, icon: Icon }) => (
          <NavLink key={to} to={to} end className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-medium transition md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
            <Icon size={19} aria-hidden />
            <span className="md:hidden">{short}</span>
            <span className="hidden md:inline">{label}</span>
          </NavLink>
        ))}

        <div className="mt-auto hidden border-t border-slate-700 pt-4 md:block">
          <p className="truncate px-3 text-xs text-slate-400">{data.email}</p>
          <button onClick={() => signOut(auth)} className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white">
            <LogOut size={18} aria-hidden /> Log out
          </button>
        </div>
      </nav>

      <header className="border-b border-slate-200 bg-white px-5 py-4 md:px-8">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-sm text-slate-500">{today}</p>
      </header>

      <main className="mx-auto max-w-6xl p-5 pb-28 md:p-8">
        <Outlet context={data} />
      </main>
    </div>
  )
}