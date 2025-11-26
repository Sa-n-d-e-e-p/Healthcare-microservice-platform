import React, { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import { useAuth } from '../AuthContext'
export default function Doctors(){
  const { token, user } = useAuth()
  const role = user?.role
  const [list, setList] = useState([])
  const [firstName, setFirst] = useState('')
  const [lastName, setLast] = useState('')
  const [specialization, setSpec] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  async function load(){ setList(await apiFetch('/api/profiles/doctors',{ token })) }
  useEffect(()=>{ load() }, [])
  async function create(){
    await apiFetch('/api/profiles/doctors',{ method:'POST', token, body:{ firstName, lastName, specialization, email, phone } })
    setFirst(''); setLast(''); setSpec(''); setEmail(''); setPhone(''); load()
  }
  if (role !== 'ADMIN') return <div className="card">Admin-only. Please login as admin.</div>
  return (
    <div className="grid">
      <div className="card">
        <h3>Doctors</h3>
        <div className="small mb">Total: {list.length}</div>
        {list.map(d=>(
          <div key={d.id} className="mb">
            <strong>Dr. {d.firstName} {d.lastName}</strong><br/>
            <span className="small">{d.specialization} — {d.email || '—'}</span>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Add Doctor (Profile)</h3>
        <label className="label">First name</label>
        <input className="input" value={firstName} onChange={e=>setFirst(e.target.value)} />
        <label className="label">Last name</label>
        <input className="input" value={lastName} onChange={e=>setLast(e.target.value)} />
        <label className="label">Specialization</label>
        <input className="input" value={specialization} onChange={e=>setSpec(e.target.value)} />
        <label className="label">Email (must match doctor user)</label>
        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} />
        <label className="label">Phone</label>
        <input className="input" value={phone} onChange={e=>setPhone(e.target.value)} />
        <button className="btn primary mt" onClick={create}>Create</button>
      </div>
    </div>
  )
}
