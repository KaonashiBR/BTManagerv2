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
        display: 'grid',
        placeItems: 'center',
        background:
          'linear-gradient(180deg, #fff7ed 0%, #f8fafc 22%, #eff6ff 100%)',
        padding: '24px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#fff',
          borderRadius: '28px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 18px 40px rgba(15, 23, 42, 0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '28px',
            background:
              'linear-gradient(135deg, #0f172a 0%, #1d4ed8 38%, #f97316 100%)',
            color: '#fff',
            display: 'grid',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '18px',
              background: 'rgba(255,255,255,0.16)',
              display: 'grid',
              placeItems: 'center',
              fontSize: '26px',
            }}
          >
            🎾
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: '32px',
              lineHeight: 1.05,
              fontWeight: 900,
            }}
          >
            Entrar no BT Manager
          </h1>

          <p
            style={{
              margin: 0,
              color: 'rgba(255,255,255,0.86)',
              lineHeight: 1.6,
              fontSize: '15px',
            }}
          >
            Acesse o painel de arenas, categorias e torneios.
          </p>
        </div>

        <div style={{ padding: '28px', display: 'grid', gap: '16px' }}>
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: '12px' }}>
            <input
              className="input"
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              className="input"
              type="password"
              placeholder="Sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div
            style={{
              padding: '14px',
              borderRadius: '18px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              color: '#64748b',
              fontSize: '13px',
              lineHeight: 1.6,
              fontWeight: 700,
            }}
          >
            Use a conta cadastrada no Supabase para liberar o acesso ao sistema.
          </div>
        </div>
      </div>
    </div>
  )
}