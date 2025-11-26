import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
export default function Register(){
  const nav = useNavigate()
  const { register } = useAuth()
  const [email, setEmail] = useState('pat@example.com')
  const [password, setPassword] = useState('pass123')
  const [err, setErr] = useState(''); const [ok, setOk] = useState('')
  async function onSubmit(e){
    e.preventDefault(); setErr(''); setOk('')
    try { await register(email, password); setOk('Registered. You can login now.'); setTimeout(()=>nav('/login'), 500) }
    catch (e) { setErr(e.message) }
  }
  return (
    <div className="card">
      <h2>Register (Patient only)</h2>
      {err && <p style={{color:'#ef4444'}}>{err}</p>}
      {ok && <p style={{color:'#22d3ee'}}>{ok}</p>}
      <form onSubmit={onSubmit}>
        <label className="label">Email</label>
        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} />
        <label className="label">Password</label>
        <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn primary mt" type="submit">Create Account</button>
      </form>
  <p className="small mt">Doctors are created by Admin. Admin is bootstrapped on the auth-service start.</p>
    </div>
  )
}
