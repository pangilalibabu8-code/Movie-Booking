import { NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import AdminRoute from './components/AdminRoute'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/authContext'
import AdminDashboard from './pages/AdminDashboard'
import Bookings from './pages/Bookings'
import Home from './pages/Home'
import Login from './pages/Login'
import MovieDetails from './pages/MovieDetails'
import Movies from './pages/Movies'
import MyBookings from './pages/MyBookings'
import Profile from './pages/Profile'
import Register from './pages/Register'

function App() {
  const { isAuthenticated, user, logout } = useAuth()

  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="brand" to="/">
          <span className="brand-mark">C</span>
          <span>CINEPASS</span>
        </NavLink>
        <nav className="site-nav" aria-label="Primary navigation">
          <NavLink to="/movies">Movies</NavLink>
          <NavLink to="/bookings">Book tickets</NavLink>
          <NavLink to="/my-bookings">My bookings</NavLink>
        </nav>
        <div className="account-nav">
          {isAuthenticated ? (
            <>
              <NavLink to="/profile">{user?.name || 'Profile'}</NavLink>
              {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
              <button className="logout-button" type="button" onClick={logout}>Sign out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <NavLink className="nav-cta" to="/register">Join now</NavLink>
            </>
          )}
        </div>
      </header>

      <main className="page-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/movies/:id" element={<MovieDetails />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/profile" element={<Profile />} />
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
          </Route>
        </Routes>
      </main>

      <footer className="site-footer">
        <span>CINEPASS</span>
        <span>Movie ticket booking system</span>
      </footer>
    </div>
  )
}

export default App
