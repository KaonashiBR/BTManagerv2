import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function AdminPage() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [arenas, setArenas] = useState([])
  const [selectedArenaId, setSelectedArenaId] = useState('')
  const [accessList, setAccessList] = useState([])

  const [email, setEmail] = useState('')
  const [role, setRole] = useState('editor')

  async function loadOwnedArenas() {
    if (!user) return

    const { data, error } = await supabase
      .from('arenas')
      .select('*')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Erro ao carregar arenas do admin: ' + error.message)
      setLoading(false)
      return
    }

    const arenaList = data || []
    setArenas(arenaList)

    if (arenaList.length > 0 && !selectedArenaId) {
      setSelectedArenaId(arenaList[0].id)
    }

    if (arenaList.length === 0) {
      setSelectedArenaId('')
    }
  }

  async function loadAccessList(arenaId) {
    if (!arenaId) {
      setAccessList([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('arena_access')
      .select('*')
      .eq('arena_id', arenaId)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Erro ao carregar acessos: ' + error.message)
      setLoading(false)
      return
    }

    setAccessList(data || [])
    setLoading(false)
  }

  useEffect(() => {
    async function init() {
      setLoading(true)
      await loadOwnedArenas()
      setLoading(false)
    }

    init()
  }, [user])

  useEffect(() => {
    if (selectedArenaId) {
      setLoading(true)
      loadAccessList(selectedArenaId)
    } else {
      setAccessList([])
    }
  }, [selectedArenaId])

  async function handleAddAccess(e) {
    e.preventDefault()

    if (!selectedArenaId) {
      alert('Escolha uma arena antes de liberar acessos.')
      return
    }

    if (!email.trim()) {
      alert('Digite o e-mail que terá acesso.')
      return
    }

    setSaving(true)

    const { error } = await supabase.from('arena_access').insert({
      arena_id: selectedArenaId,
      email: email.trim().toLowerCase(),
      role,
      user_id: user.id,
    })

    setSaving(false)

    if (error) {
      alert('Erro ao liberar acesso: ' + error.message)
      return
    }

    alert('Acesso liberado com sucesso.')
    setEmail('')
    setRole('editor')
    loadAccessList(selectedArenaId)
  }

  async function handleDeleteAccess(accessId) {
    const confirmar = window.confirm('Tem certeza que deseja remover este acesso?')

    if (!confirmar) return

    const { error } = await supabase
      .from('arena_access')
      .delete()
      .eq('id', accessId)

    if (error) {
      alert('Erro ao remover acesso: ' + error.message)
      return
    }

    alert('Acesso removido com sucesso.')
    loadAccessList(selectedArenaId)
  }

  const selectedArena = arenas.find((arena) => arena.id === selectedArenaId) || null

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Admin</h1>
            <p className="subtitle">Carregando painel administrativo...</p>
          </div>
        </div>
      </div>
    )
  }

  if (arenas.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Admin</h1>
            <p className="subtitle">
              Você ainda não criou nenhuma arena.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="container" style={{ display: 'grid', gap: '20px' }}>
        <div className="card">
          <h1 className="title">Admin</h1>
          <p className="subtitle">
            Aqui você define quais e-mails podem editar categorias e torneios de cada arena.
          </p>
        </div>

        <div className="card">
          <h2 className="title" style={{ fontSize: '22px' }}>
            Escolher arena
          </h2>

          <div className="form-grid">
            <select
              className="input"
              value={selectedArenaId}
              onChange={(e) => setSelectedArenaId(e.target.value)}
            >
              {arenas.map((arena) => (
                <option key={arena.id} value={arena.id}>
                  {arena.name}
                </option>
              ))}
            </select>
          </div>

          {selectedArena ? (
            <div style={{ marginTop: '16px' }}>
              <strong>Arena selecionada:</strong>
              <div>{selectedArena.name}</div>
            </div>
          ) : null}
        </div>

        <div className="card">
          <h2 className="title" style={{ fontSize: '22px' }}>
            Liberar acesso por e-mail
          </h2>

          <form className="form-grid" onSubmit={handleAddAccess}>
            <input
              className="input"
              type="email"
              placeholder="E-mail que terá acesso"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <select
              className="input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="editor">Editor</option>
            </select>

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Liberar acesso'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="title" style={{ fontSize: '22px' }}>
            E-mails com acesso nesta arena
          </h2>

          {accessList.length === 0 ? (
            <p className="subtitle">Nenhum acesso liberado para esta arena.</p>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {accessList.map((access) => (
                <div
                  key={access.id}
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '16px',
                    padding: '16px',
                    display: 'grid',
                    gap: '12px',
                  }}
                >
                  <div>
                    <strong>E-mail:</strong>
                    <div>{access.email}</div>
                  </div>

                  <div>
                    <strong>Perfil:</strong>
                    <div>{access.role}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      className="btn"
                      type="button"
                      onClick={() => handleDeleteAccess(access.id)}
                      style={{ background: '#b91c1c', color: '#fff' }}
                    >
                      Remover acesso
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}