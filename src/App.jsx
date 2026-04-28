import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Layout from './components/Layout'
import ArenasPage from './pages/ArenasPage'
import CategoriesPage from './pages/CategoriesPage'
import TournamentsPage from './pages/TournamentsPage'
import TournamentManagePage from './pages/TournamentManagePage'
import MyArenaPage from './pages/MyArenaPage'
import LoginPage from './pages/LoginPage'

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        fontWeight: 700,
        color: '#64748b',
      }}>
        Carregando...
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/arenas" replace /> : <LoginPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute user={user}>
              <Layout user={user} />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/arenas" replace />} />
          <Route path="arenas" element={<ArenasPage user={user} />} />
          <Route path="arenas/:arenaId/categories" element={<CategoriesPage user={user} />} />
          <Route path="arenas/:arenaId/categories/:categoryId/tournaments" element={<TournamentsPage user={user} />} />
          <Route path="arenas/:arenaId/categories/:categoryId/tournaments/:tournamentId" element={<TournamentManagePage user={user} />} />
          <Route path="my-arena" element={<MyArenaPage user={user} />} />
        </Route>

        <Route path="*" element={<Navigate to="/arenas" replace />} />
      </Routes>
    </BrowserRouter>
  )
}