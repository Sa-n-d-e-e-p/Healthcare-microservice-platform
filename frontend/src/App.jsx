import React from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Doctors from './pages/Doctors'
import Book from './pages/Book'
import MyAppointments from './pages/MyAppointments'
import DoctorAppointments from './pages/DoctorAppointments'

function Nav(){
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const role = user?.role
  return (
    <div className="nav">
      <Link to="/">Healthcare</Link>
      {role === 'ADMIN' && <Link to="/doctors">Doctors (Admin)</Link>}
      {role === 'PATIENT' && <Link to="/book">Book</Link>}
      {role === 'PATIENT' && <Link to="/appointments">My Appointments</Link>}
      {role === 'DOCTOR' && <Link to="/doctor">Doctor</Link>}
      <div className="spacer" />
      { user ? <>
        <span className="small">Signed in: {user.sub} ({role})</span>
        <button className="btn" onClick={()=>{ logout(); nav('/login') }}>Logout</button>
      </> : <>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
      </> }
    </div>
  )
}

function Private({ children }){
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

function Home(){
  return (
    <div className="card">
      <h2>Welcome</h2>
      <p>Role-aware UI: Admin creates doctors, Patients book, Doctors see their own schedule.</p>
    </div>
  )
}

export default function App(){
  return (
    <>
      <Nav />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/doctors" element={<Private><Doctors /></Private>} />
          <Route path="/book" element={<Private><Book /></Private>} />
          <Route path="/appointments" element={<Private><MyAppointments /></Private>} />
          <Route path="/doctor" element={<Private><DoctorAppointments /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  )
}
