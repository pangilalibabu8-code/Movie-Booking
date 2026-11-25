import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/authContext'

function AdminRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <div className="route-status">Checking your permissions...</div>
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default AdminRoute
