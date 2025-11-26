import React, { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import { useAuth } from '../AuthContext'
export default function DoctorAppointments(){
  const { token, user } = useAuth()
  const role = user?.role
  const [list, setList] = useState([])
  const [err, setErr] = useState('')
  useEffect(()=>{ apiFetch('/api/appointments?mine=true',{ token }).then(setList).catch(e=>setErr(e.message)) }, [])
  if (role !== 'DOCTOR') return <div className="card">Doctor view only.</div>
  return (
    <div className="card">
      <h2>My Schedule (Doctor)</h2>
      {err && <p style={{color:'#ef4444'}}>{err}</p>}
      <div className="small mb">Total: {list.length}</div>
      {list.map(a => (
        <div key={a.id} className="mb" style={{borderBottom:'1px solid #1f2937', paddingBottom:8}}>
          <div><strong>ID:</strong> {a.id} <span className="small">Patient #{a.patientId}</span></div>
          <div><strong>When:</strong> {a.scheduledAt} ({a.durationMinutes}m)</div>
          <div><strong>Reason:</strong> {a.reason || '—'}</div>
        </div>
      ))}
    </div>
  )
}
