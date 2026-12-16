import { useState, type FormEvent } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../firebase'

export default function Login() {
  const [isNew, setNew] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const run = async (action: () => Promise<unknown>) => {
    setMsg('')
    try { await action() } catch (e) { setMsg((e as Error).message) }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); run(() => (isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password)) }
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-semibold">WorkHours Tracker</h1>
      <form onSubmit={submit} className="card space-y-3">
        <label className="block">Email<input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="block">Password<input className="input" type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} /></label>
        {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
        <button className="btn w-full">{isNew ? 'Create account' : 'Log in'}</button>
        <button type="button" className="link block" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'Create a new account'}</button>
        <button type="button" className="link block" onClick={() => run(async () => { await sendPasswordResetEmail(auth, email); setMsg('If the account exists, a reset email is on its way.') })}>Forgot password</button>
      </form>
    </main>
  )
}
