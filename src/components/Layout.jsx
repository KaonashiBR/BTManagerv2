import { Link, Outlet, useLocation } from 'react-router-dom'

export default function Layout() {
  const location = useLocation()

  const navItems = [
    { to: '/arenas', label: 'Arenas', emoji: '🏟️' },
    { to: '/my-arena', label: 'Minha Arena', emoji: '⭐' },
  ]

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #fff7ed 0%, #f8fafc 22%, #eff6ff 100%)',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          backdropFilter: 'blur(12px)',
          background: 'rgba(255,255,255,0.82)',
          borderBottom: '1px solid rgba(226,232,240,0.9)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            minHeight: '78px',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/arenas"
            style={{
              textDecoration: 'none',
              color: '#0f172a',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '18px',
                background:
                  'linear-gradient(135deg, #0f172a 0%, #1d4ed8 38%, #f97316 100%)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                boxShadow: '0 10px 22px rgba(15, 23, 42, 0.18)',
              }}
            >
              🎾
            </div>

            <div style={{ display: 'grid', gap: '2px' }}>
              <span
                style={{
                  fontSize: '20px',
                  fontWeight: 900,
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                }}
              >
                BT Manager
              </span>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                Gestão de torneios
              </span>
            </div>
          </Link>

          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            {navItems.map((item) => {
              const active = location.pathname.startsWith(item.to)

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  style={{
                    textDecoration: 'none',
                  }}
                >
                  <button
                    type="button"
                    style={{
                      border: active ? '2px solid transparent' : '1px solid #e2e8f0',
                      background: active
                        ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)'
                        : '#ffffff',
                      color: active ? '#fff' : '#0f172a',
                      borderRadius: '16px',
                      padding: '12px 16px',
                      cursor: 'pointer',
                      fontWeight: 900,
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: active
                        ? '0 10px 22px rgba(249,115,22,0.25)'
                        : '0 6px 16px rgba(15,23,42,0.05)',
                    }}
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                </Link>
              )
            })}
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  )
}