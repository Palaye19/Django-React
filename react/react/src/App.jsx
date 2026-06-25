import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './components/Home'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import Dashboard_User from './components/Dashboard_User'
import Contact from './components/Contact'

const AdminRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
  const isAdmin = localStorage.getItem('isAdmin') === 'true'
  return isAuthenticated && isAdmin ? children : <Navigate to="/login" replace />
}

const UserRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
  const isAdmin = localStorage.getItem('isAdmin')
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (isAdmin === 'true') return <Navigate to="/dashboard" replace />
  if (isAdmin !== 'false') return <Navigate to="/login" replace />
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/login' element={<Login/>} />
        <Route path='/register' element={<Register/>} />
        <Route path='/dashboard' element={<AdminRoute><Dashboard/></AdminRoute>} />
        <Route path='/dashboard-user' element={<UserRoute><Dashboard_User/></UserRoute>} />
        <Route path='/contact' element={<Contact/>}></Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
