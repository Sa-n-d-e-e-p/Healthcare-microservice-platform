import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
export default function Login(){
  const nav = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('pat@example.com')
  const [password, setPassword] = useState('pass123')
  const [err, setErr] = useState('')
  async function onSubmit(e){
    e.preventDefault(); setErr('')
    try { await login(email, password); nav('/') } catch (e) { setErr(e.message) }
  }
  return (
    <div className="card">
      <h2>Login</h2>
      {err && <p style={{color:'#ef4444'}}>{err}</p>}
      <form onSubmit={onSubmit}>
        <label className="label">Email</label>
        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} />
        <label className="label">Password</label>
        <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn primary mt" type="submit">Sign In</button>
      </form>
      <p className="small mt">Use admin@example.com / Admin@123 (ADMIN) or doc1@clinic.org / DocPass@123 (DOCTOR) after you create them.</p>
    </div>
  )
}
