import { formatDate, getTournamentModeLabel } from '../../lib/tournament-utils'

export default function TournamentHeader({
  tournament,
  arena,
  category,
  stage,
  activeTab,
  setActiveTab,
}) {
  const tabs = [
    { id: 'overview', label: 'Visão geral', emoji: '🏟️' },
    { id: 'participants', label: 'Inscritos', emoji: '👥' },
    { id: 'groups', label: 'Grupos', emoji: '🧩' },
    { id: 'matches', label: 'Partidas', emoji: '🎾' },
    { id: 'standings', label: 'Classificação', emoji: '🏆' },
    { id: 'knockout', label: 'Mata-mata', emoji: '🔥' },
  ]

  return (
    <div
      style={{
        display: 'grid',
        gap: '20px',
      }}
    >
      <div
        style={{
          background:
            'linear-gradient(135deg, #0f172a 0%, #1d4ed8 35%, #f97316 100%)',
          color: '#fff',
          borderRadius: '28px',
          padding: '28px',
          boxShadow: '0 18px 40px rgba(15, 23, 42, 0.22)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-40px',
            width: '180px',
            height: '180px',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.10)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-60px',
            left: '-40px',
            width: '170px',
            height: '170px',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.08)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, display: 'grid', gap: '18px' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <Badge label={arena?.name || 'Arena'} background="rgba(255,255,255,0.16)" />
            <Badge label={category?.name || 'Categoria'} background="rgba(255,255,255,0.16)" />
            <Badge
              label={getTournamentModeLabel(tournament?.mode)}
              background="rgba(255,255,255,0.16)"
            />
            <Badge
              label={tournament?.event_date ? formatDate(tournament.event_date) : 'Sem data'}
              background="rgba(255,255,255,0.16)"
            />
            {stage?.name ? (
              <Badge label={stage.name} background="rgba(255,255,255,0.16)" />
            ) : null}
          </div>

          <div style={{ display: 'grid', gap: '10px' }}>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(30px, 4vw, 44px)',
                lineHeight: 1.05,
                fontWeight: 900,
                letterSpacing: '-0.02em',
              }}
            >
              {tournament?.name || 'Torneio'}
            </h1>

            <p
              style={{
                margin: 0,
                color: 'rgba(255,255,255,0.88)',
                fontSize: '16px',
                maxWidth: '780px',
                lineHeight: 1.6,
              }}
            >
              Gerencie inscritos, grupos, jogos, classificação e mata-mata em uma
              tela mais prática, visual e amigável.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            <MetricCard
              title="Formato"
              value={getTournamentModeLabel(tournament?.mode)}
              tone="rgba(255,255,255,0.12)"
            />
            <MetricCard
              title="Fase atual"
              value={stage?.name || 'Não definida'}
              tone="rgba(255,255,255,0.12)"
            />
            <MetricCard
              title="Data"
              value={tournament?.event_date ? formatDate(tournament.event_date) : 'Sem data'}
              tone="rgba(255,255,255,0.12)"
            />
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          background: '#ffffff',
          padding: '10px',
          borderRadius: '22px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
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
                border: 'none',
                borderRadius: '16px',
                padding: '14px 18px',
                cursor: 'pointer',
                fontWeight: 800,
                fontSize: '14px',
                background: active
                  ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)'
                  : '#f8fafc',
                color: active ? '#fff' : '#334155',
                boxShadow: active ? '0 10px 24px rgba(249, 115, 22, 0.28)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Badge({ label, background }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8px 12px',
        borderRadius: '999px',
        background,
        color: '#fff',
        fontSize: '13px',
        fontWeight: 800,
        letterSpacing: '0.01em',
      }}
    >
      {label}
    </span>
  )
}

function MetricCard({ title, value, tone }) {
  return (
    <div
      style={{
        background: tone,
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '18px',
        padding: '16px',
        display: 'grid',
        gap: '6px',
      }}
    >
      <span
        style={{
          fontSize: '12px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'rgba(255,255,255,0.72)',
        }}
      >
        {title}
      </span>
      <span
        style={{
          fontSize: '18px',
          fontWeight: 900,
          color: '#fff',
          lineHeight: 1.2,
        }}
      >
        {value}
      </span>
    </div>
  )
}