import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import type { Data } from '../main'

export default function Settings() {
  const { uid, email, rate } = useOutletContext<Data>()
  const [value, setValue] = useState(String(rate))
  const [msg, setMsg] = useState('')
  return (
    <div className="card max-w-md space-y-3">
      <p>Signed in as {email}</p>
      <label className="block">Default hourly rate (SEK)<input className="input" type="number" min="1" max="10000" value={value} onChange={e => setValue(e.target.value)} /></label>
      <button className="btn" disabled={!(+value >= 1 && +value <= 10000)} onClick={() => setDoc(doc(db, 'users', uid), { hourlyRate: +value }).then(() => setMsg('Saved'), e => setMsg(e.message))}>Save rate</button>
      <p role="status">{msg}</p>
      <button className="link" onClick={() => signOut(auth)}>Log out</button>
    </div>
  )
}
