export default function TournamentTabs({
  activeTab,
  setActiveTab,
  counts = {},
}) {
  const tabs = [
    {
      id: 'overview',
      label: 'Visão geral',
      emoji: '🏟️',
      count: null,
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    },
    {
      id: 'participants',
      label: 'Inscritos',
      emoji: '👥',
      count: counts.participants || 0,
      background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    },
    {
      id: 'groups',
      label: 'Grupos',
      emoji: '🧩',
      count: counts.groups || 0,
      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    },
    {
      id: 'matches',
      label: 'Partidas',
      emoji: '🎾',
      count: counts.matches || 0,
      background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
    },
    {
      id: 'standings',
      label: 'Classificação',
      emoji: '🏆',
      count: counts.standings || 0,
      background: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
    },
    {
      id: 'knockout',
      label: 'Mata-mata',
      emoji: '🔥',
      count: counts.knockout || 0,
      background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
    },
  ]

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '14px',
      }}
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.id

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              border: active ? '2px solid transparent' : '1px solid #e5e7eb',
              background: active ? tab.background : '#ffffff',
              color: active ? '#ffffff' : '#0f172a',
              borderRadius: '22px',
              padding: '18px',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'grid',
              gap: '12px',
              boxShadow: active
                ? '0 16px 34px rgba(15, 23, 42, 0.18)'
                : '0 8px 22px rgba(15, 23, 42, 0.06)',
              transform: active ? 'translateY(-2px)' : 'translateY(0)',
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '14px',
                  background: active ? 'rgba(255,255,255,0.18)' : '#f8fafc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                }}
              >
                {tab.emoji}
              </div>

              {tab.count !== null ? (
                <span
                  style={{
                    minWidth: '34px',
                    height: '34px',
                    borderRadius: '999px',
                    padding: '0 10px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: active ? 'rgba(255,255,255,0.18)' : '#f1f5f9',
                    color: active ? '#fff' : '#334155',
                    fontSize: '13px',
                    fontWeight: 900,
                  }}
                >
                  {tab.count}
                </span>
              ) : null}
            </div>

            <div style={{ display: 'grid', gap: '4px' }}>
              <span
                style={{
                  fontSize: '15px',
                  fontWeight: 900,
                  lineHeight: 1.2,
                }}
              >
                {tab.label}
              </span>

              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: active ? 'rgba(255,255,255,0.75)' : '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Abrir módulo
              </span>
            </div>
          </button>
        )
      })}
    </div>
  )
}