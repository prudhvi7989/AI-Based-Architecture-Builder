import React, { useState } from 'react'
import AuthPage from './pages/AuthPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Chatbot from './components/Chatbot.jsx'

export default function App(){
  const token = localStorage.getItem('token')
  const [user, setUser] = useState(token ? JSON.parse(localStorage.getItem('user')) : null)
  
  if(!user) return <AuthPage onAuth={(u,t)=>{ localStorage.setItem('token', t); localStorage.setItem('user', JSON.stringify(u)); setUser(u); }} />
  
  return (
    <>
      <Dashboard user={user} onLogout={()=>{ localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); }} />
      <Chatbot />
    </>
  )
}
