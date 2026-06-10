import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'
import Login from './components/login/login.jsx'
import Dashboard from './components/dashboard/dashboard.jsx'
import ProjectDetail from './components/dashboard/projectdetail.jsx'


function App() {
  // Check for user in localStorage on initial load
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login onLoginSuccess = {(u) => setUser(u)} />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path = "/project/:projectId" element = {user ? <ProjectDetail/> : <Navigate to = "/login" />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
