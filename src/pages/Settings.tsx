import { useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router-dom'
import { sendPasswordResetEmail, signOut } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { LogOut } from 'lucide-react'
import { auth, db } from '../firebase'
import type { Data } from '../main'

export default function Settings() {
  const { uid, email, rate } = useOutletContext<Data>()
  const [value, setValue] = useState(String(rate))
  const [msg, setMsg] = useState('')
  const valid = +value >= 1 && +value <= 10000

  function save(e: FormEvent) {
    e.preventDefault()
    if (!valid) return
    setDoc(doc(db, 'users', uid), { hourlyRate: +value })
      .then(() => setMsg('Rate saved'), err => setMsg('Not saved: ' + err.message))
  }

  const reset = () => sendPasswordResetEmail(auth, email)
    .then(() => setMsg('Password reset email sent'), err => setMsg(err.message))

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <section className="card flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-lg font-semibold text-white">
          {email.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="text-sm text-slate-500">Signed in as</p>
          <p className="truncate font-semibold">{email}</p>
        </div>
      </section>

      <form onSubmit={save} className="card space-y-3">
        <h2 className="font-semibold">Pay</h2>
        <label className="block text-sm font-medium">Default hourly rate (SEK)
          <input className="input" type="number" step="any" min="1" max="10000" required value={value}
            onChange={e => { setValue(e.target.value); setMsg('') }} />
        </label>
        <p className="text-sm text-slate-500">Used for new records. Saved records stay as they are.</p>
        <button className="btn" disabled={!valid}>Save rate</button>
      </form>

      <section className="card space-y-3">
        <h2 className="font-semibold">Account</h2>
        <button className="link block" onClick={reset}>Send password reset email</button>
        <button onClick={() => signOut(auth)} className="flex cursor-pointer items-center gap-2 rounded-xl border border-red-200 px-4 py-2 font-medium text-red-700 hover:bg-red-50">
          <LogOut size={18} aria-hidden /> Log out
        </button>
      </section>

      {msg && <p role="status" className="rounded-xl bg-slate-800 p-3 text-sm text-white">{msg}</p>}
    </div>
  )
}