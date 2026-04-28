import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppShell() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    const { error } = await signOut()

    if (error) {
      alert('Erro ao sair: ' + error.message)
      return
    }

    navigate('/login')
  }

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">BT Manager V2</div>

          <nav className="nav">
            <Link to="/">Home</Link>
            <Link to="/publico">Ao Vivo</Link>

            {user ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/minha-arena">Minha Arena</Link>
                <Link to="/categorias">Categorias</Link>
                <Link to="/torneios">Torneios</Link>
                <Link to="/admin">Admin</Link>
              </>
            ) : (
              <Link to="/login">Login</Link>
            )}

            {user ? (
              <>
                <span style={{ color: '#6b7280', fontWeight: 700 }}>
                  {user.email}
                </span>
                <button className="btn btn-primary" onClick={handleLogout}>
                  Sair
                </button>
              </>
            ) : null}
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  )
}