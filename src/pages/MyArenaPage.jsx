import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function MyArenaPage() {
  const [loading, setLoading] = useState(true)
  const [arenas, setArenas] = useState([])

  async function loadData() {
    setLoading(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setArenas([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('arenas')
      .select('*')
      .or(`owner_id.eq.${user.id},manager_emails.cs.{${user.email}}`)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Erro ao carregar suas arenas: ' + error.message)
      setLoading(false)
      return
    }

    setArenas(data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Minha Arena</h1>
            <p className="subtitle">Carregando suas arenas...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="page"
      style={{
        background: 'linear-gradient(180deg, #fff7ed 0%, #f8fafc 20%, #eff6ff 100%)',
        minHeight: '100vh',
      }}
    >
      <div
        className="container"
        style={{
          display: 'grid',
          gap: '20px',
          paddingBottom: '40px',
        }}
      >
        <div
          style={{
            background:
              'linear-gradient(135deg, #0f172a 0%, #1d4ed8 38%, #f97316 100%)',
            color: '#fff',
            borderRadius: '28px',
            padding: '28px',
            boxShadow: '0 18px 40px rgba(15, 23, 42, 0.18)',
            display: 'grid',
            gap: '14px',
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <Badge>{arenas.length} arenas com acesso</Badge>
            <Badge>Painel rápido</Badge>
          </div>

          <div style={{ display: 'grid', gap: '8px' }}>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(30px, 4vw, 44px)',
                lineHeight: 1.05,
                fontWeight: 900,
              }}
            >
              Minha Arena
            </h1>

            <p
              style={{
                margin: 0,
                maxWidth: '760px',
                color: 'rgba(255,255,255,0.88)',
                fontSize: '15px',
                lineHeight: 1.6,
              }}
            >
              Veja rapidamente as arenas às quais seu login tem acesso e entre
              direto nas categorias.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '18px',
          }}
        >
          {arenas.length === 0 ? (
            <div
              style={{
                background: '#fff',
                borderRadius: '26px',
                border: '1px dashed #cbd5e1',
                padding: '22px',
                color: '#64748b',
                fontWeight: 700,
              }}
            >
              Nenhuma arena encontrada para seu login.
            </div>
          ) : (
            arenas.map((arena) => (
              <div
                key={arena.id}
                style={{
                  background: '#fff',
                  borderRadius: '28px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
                  overflow: 'hidden',
                  display: 'grid',
                }}
              >
                <div
                  style={{
                    height: '180px',
                    backgroundImage: arena.image_url
                      ? `url(${arena.image_url})`
                      : 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 40%, #f97316 100%)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        arena.image_url
                          ? 'linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.74) 100%)'
                          : 'transparent',
                    }}
                  />

                  <div
                    style={{
                      position: 'absolute',
                      left: '18px',
                      right: '18px',
                      bottom: '18px',
                      display: 'grid',
                      gap: '6px',
                      color: '#fff',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '24px',
                        fontWeight: 900,
                        lineHeight: 1.05,
                      }}
                    >
                      {arena.name}
                    </div>

                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: 'rgba(255,255,255,0.88)',
                      }}
                    >
                      {arena.city || 'Cidade não informada'}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '20px',
                    display: 'grid',
                    gap: '14px',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '10px',
                    }}
                  >
                    <MiniInfo label="Arena" value={arena.name} />
                    <MiniInfo label="Cidade" value={arena.city || 'Sem cidade'} />
                  </div>

                  <Link
                    to={`/arenas/${arena.id}/categories`}
                    style={{
                      textDecoration: 'none',
                    }}
                  >
                    <button
                      className="btn"
                      type="button"
                      style={{
                        width: '100%',
                        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                        color: '#fff',
                      }}
                    >
                      Abrir categorias
                    </button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function Badge({ children }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8px 12px',
        borderRadius: '999px',
        background: 'rgba(255,255,255,0.16)',
        color: '#fff',
        fontSize: '13px',
        fontWeight: 800,
      }}
    >
      {children}
    </span>
  )
}

function MiniInfo({ label, value }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '14px',
        display: 'grid',
        gap: '4px',
      }}
    >
      <span
        style={{
          fontSize: '12px',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#64748b',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '15px',
          fontWeight: 900,
          color: '#0f172a',
        }}
      >
        {value}
      </span>
    </div>
  )
}