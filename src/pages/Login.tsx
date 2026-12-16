import { useState, type FormEvent } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'
import { Clock } from 'lucide-react'
import { auth } from '../firebase'

type Mode = 'login' | 'signup' | 'forgot'

const text = {
  login: { title: 'Welcome back', button: 'Log in' },
  signup: { title: 'Create your account', button: 'Create account' },
  forgot: { title: 'Reset your password', button: 'Send reset link' },
}

const errors: Record<string, string> = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/email-already-in-use': 'This email already has an account. Log in instead.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Wait a little and try again.',
  'auth/admin-restricted-operation': 'New accounts are turned off.',
}

export default function Login() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [msg, setMsg] = useState({ ok: false, text: '' })
  const [busy, setBusy] = useState(false)

  const go = (next: Mode) => { setMode(next); setPassword(''); setConfirm(''); setMsg({ ok: false, text: '' }) }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (mode === 'signup' && password !== confirm) return setMsg({ ok: false, text: 'Passwords do not match.' })
    setBusy(true)
    setMsg({ ok: false, text: '' })
    try {
      if (mode === 'login') await signInWithEmailAndPassword(auth, email, password)
      else if (mode === 'signup') await createUserWithEmailAndPassword(auth, email, password)
      else {
        await sendPasswordResetEmail(auth, email)
        setMsg({ ok: true, text: 'If the account exists, a reset email is on its way.' })
      }
    } catch (err: any) {
      setMsg({ ok: false, text: errors[err.code] ?? 'Something went wrong. Please try again.' })
    }
    setBusy(false)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 p-5">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3 text-white">
          <span className="rounded-xl bg-blue-600 p-2"><Clock size={22} aria-hidden /></span>
          <span className="text-xl font-semibold">WorkHours Tracker</span>
        </div>

        <form onSubmit={submit} className="card space-y-4 sm:p-8">
          <h1 className="text-2xl font-semibold">{text[mode].title}</h1>

          <label className="block text-sm font-medium">Email
            <input className="input" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </label>

          {mode !== 'forgot' && (
            <label className="block text-sm font-medium">Password
              <input className="input" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={6} value={password} onChange={e => setPassword(e.target.value)} />
            </label>
          )}

          {mode === 'signup' && (
            <label className="block text-sm font-medium">Confirm password
              <input className="input" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} />
            </label>
          )}

          {msg.text && <p role="alert" className={`rounded-xl p-3 text-sm ${msg.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}

          <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : text[mode].button}</button>

          <div className="flex flex-wrap justify-between gap-2 text-sm">
            {mode === 'login' ? (
              <>
                <button type="button" className="link" onClick={() => go('signup')}>Create account</button>
                <button type="button" className="link" onClick={() => go('forgot')}>Forgot password?</button>
              </>
            ) : (
              <button type="button" className="link" onClick={() => go('login')}>Back to log in</button>
            )}
          </div>
        </form>
      </div>
    </main>
  )
}