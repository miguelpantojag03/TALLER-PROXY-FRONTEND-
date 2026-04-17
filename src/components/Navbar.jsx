import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PlanBadge from './PlanBadge'
import { LogOut, Zap } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 font-bold text-white">
          <Zap size={20} className="text-blue-400" />
          AI Platform
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden sm:block">{user.username}</span>
            <PlanBadge plan={user.plan} />
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-white transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
