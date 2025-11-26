import React, { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import { useAuth } from '../AuthContext'
export default function Book(){
  const { token, user } = useAuth()
  const role = user?.role
  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctorId] = useState('1')
  const [patientId, setPatientId] = useState('1')
  const [date, setDate] = useState('2025-10-01')
  const [time, setTime] = useState('16:30')
  const [duration, setDuration] = useState(30)
  const [reason, setReason] = useState('Follow-up')
  const [msg, setMsg] = useState('')
  useEffect(()=>{ apiFetch('/api/profiles/doctors',{ token }).then(setDoctors).catch(()=>{}) }, [])
  if (role !== 'PATIENT') return <div className="card">Only patients can book.</div>
  async function create(){
    setMsg('')
    try {
      const iso = new Date(`${date}T${time}:00Z`).toISOString()
      await apiFetch('/api/appointments', { method:'POST', token,
        body: { patientId: Number(patientId), doctorId: Number(doctorId), scheduledAt: iso, durationMinutes: Number(duration), reason } })
      setMsg('Appointment booked ✔')
    } catch (e) { setMsg('Error: ' + e.message) }
  }
  return (
    <div className="card">
      <h2>Book an Appointment</h2>
      {msg && <p className="mt">{msg}</p>}
      <label className="label">Doctor</label>
      <select className="input" value={doctorId} onChange={e=>setDoctorId(e.target.value)}>
        {doctors.map(d => <option key={d.id} value={d.id}>{d.firstName} {d.lastName} ({d.specialization})</option>)}
      </select>
      <label className="label">Patient ID (demo)</label>
      <input className="input" value={patientId} onChange={e=>setPatientId(e.target.value)} />
      <div className="grid mt">
        <div><label className="label">Date</label><input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} /></div>
        <div><label className="label">Time (UTC)</label><input className="input" type="time" value={time} onChange={e=>setTime(e.target.value)} /></div>
        <div><label className="label">Duration (min)</label><input className="input" type="number" value={duration} onChange={e=>setDuration(e.target.value)} /></div>
      </div>
      <label className="label mt">Reason</label>
      <input className="input" value={reason} onChange={e=>setReason(e.target.value)} />
      <button className="btn primary mt" onClick={create}>Book</button>
    </div>
  )
}
