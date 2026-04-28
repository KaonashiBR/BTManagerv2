import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ArenasPage from './pages/ArenasPage'
import CategoriesPage from './pages/CategoriesPage'
import TournamentsPage from './pages/TournamentsPage'
import TournamentManagePage from './pages/TournamentManagePage'
import MyArenaPage from './pages/MyArenaPage'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/arenas" replace />} />
          <Route path="/arenas" element={<ArenasPage />} />
          <Route path="/arenas/:arenaId/categories" element={<CategoriesPage />} />
          <Route
            path="/categories/:categoryId/tournaments"
            element={<TournamentsPage />}
          />
          <Route path="/tournaments/:id/manage" element={<TournamentManagePage />} />
          <Route path="/my-arena" element={<MyArenaPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}