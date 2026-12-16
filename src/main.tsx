import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { collection, doc, onSnapshot } from 'firebase/firestore'
import { auth, db, configured } from './firebase'
import type { WorkLog } from './types'
import AppLayout from './layouts/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AddHours from './pages/AddHours'
import History from './pages/History'
import Settings from './pages/Settings'
import './styles/index.css'

export interface Data { uid: string; email: string; logs: WorkLog[]; rate: number }

function Private({ user }: { user: User }) {
  const [logs, setLogs] = useState<WorkLog[]>()
  const [rate, setRate] = useState<number>()
  const [error, setError] = useState('')
  useEffect(() => {
    const fail = (e: Error) => setError(e.message)
    const a = onSnapshot(collection(db, 'users', user.uid, 'workLogs'), s => setLogs(s.docs.map(d => ({ ...(d.data() as WorkLog), id: d.id }))), fail)
    const b = onSnapshot(doc(db, 'users', user.uid), s => setRate(s.data()?.hourlyRate ?? 150), fail)
    return () => { a(); b() }
  }, [user.uid])
  if (error) return <p role="alert" className="p-6 text-red-700">Could not load your data: {error}</p>
  if (!logs || rate === undefined) return <p className="p-6">Loading…</p>
  const data: Data = { uid: user.uid, email: user.email ?? '', logs, rate }
  return (
    <Routes>
      <Route element={<AppLayout data={data} />}>
        <Route index element={<Dashboard />} />
        <Route path="add/:id?" element={<AddHours />} />
        <Route path="history" element={<History />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
function App() {
  const [user, setUser] = useState<User | null>()
  useEffect(() => configured ? onAuthStateChanged(auth, setUser) : undefined, [])
  if (!configured) return <p className="p-6">Firebase is not set up yet. Follow the README, then restart the app.</p>
  if (user === undefined) return <p className="p-6">Loading…</p>
  return user ? <Private key={user.uid} user={user} /> : <Login />
}
createRoot(document.getElementById('root')!).render(<HashRouter><App /></HashRouter>)
