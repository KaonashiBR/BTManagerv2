import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      alert('Preencha e-mail e senha.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setLoading(false)
    if (error) {
      alert('Erro ao entrar: ' + error.message)
      return
    }
    navigate('/arenas')
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 50%, #f97316 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '28px',
          padding: '40px',
          width: '100%',
          maxWidth: '420px',
          boxShadow: '0 24px 48px rgba(15, 23, 42, 0.3)',
          display: 'grid',
          gap: '24px',
        }}
      >
        <div style={{ textAlign: 'center', display: 'grid', gap: '8px' }}>
          <div style={{ fontSize: '40px' }}>🎾</div>
          <h1
            style={{
              margin: 0,
              fontSize: '26px',
              fontWeight: 900,
              color: '#0f172a',
            }}
          >
            BT Manager
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: '14px',
              color: '#64748b',
              fontWeight: 600,
            }}
          >
            Acesse o painel de arenas, categorias e torneios.
          </p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'grid', gap: '6px' }}>
            <label
              style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#334155',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              E-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gap: '6px' }}>
            <label
              style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#334155',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Senha
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              border: 'none',
              background: loading
                ? '#94a3b8'
                : 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              borderRadius: '14px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: 900,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : '0 12px 24px rgba(249, 115, 22, 0.28)',
              marginTop: '6px',
            }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  borderRadius: '14px',
  padding: '12px 14px',
  fontSize: '14px',
  fontWeight: 600,
  color: '#0f172a',
  outline: 'none',
  boxSizing: 'border-box',
}