import { Link } from 'react-router-dom'
import { useAuth } from '../context/authContext'

function Profile() {
  const { user } = useAuth()

  return (
    <section className="profile-page">
      <p className="eyebrow">Account</p>
      <h1>{user.name}</h1>
      <div className="profile-details"><div><span>Name</span><strong>{user.name}</strong></div><div><span>Email</span><strong>{user.email}</strong></div><div><span>Role</span><strong>{user.role}</strong></div></div>
      <Link className="text-link" to="/my-bookings">View my bookings -&gt;</Link>
    </section>
  )
}

export default Profile
