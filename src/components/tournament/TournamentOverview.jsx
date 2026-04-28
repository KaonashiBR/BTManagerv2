import {
  formatDate,
  getKnockoutStageLabel,
  getQualifiedCount,
  getTournamentModeLabel,
} from '../../lib/tournament-utils'

export default function TournamentOverview({
  tournament,
  arena,
  category,
  stage,
  participants = [],
  groups = [],
  matches = [],
  knockoutMatches = [],
  standings = [],
  onGoToTab,
}) {
  const confirmedParticipants = participants.filter((item) => item?.status !== 'cancelled')
  const completedMatches = matches.filter((item) => item?.status === 'finished')
  const pendingMatches = matches.filter((item) => item?.status !== 'finished')
  const qualifiedCount = getQualifiedCount(groups)
  const currentKnockoutLabel = getKnockoutStageLabel(knockoutMatches)

  const cards = [
    {
      title: 'Inscritos',
      value: confirmedParticipants.length,
      subtitle: 'Participantes ativos no torneio',
      emoji: '👥',
      color: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      tab: 'participants',
    },
    {
      title: 'Grupos',
      value: groups.length,
      subtitle: 'Estrutura classificatória criada',
      emoji: '🧩',
      color: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      tab: 'groups',
    },
    {
      title: 'Partidas',
      value: matches.length,
      subtitle: `${completedMatches.length} finalizadas / ${pendingMatches.length} pendentes`,
      emoji: '🎾',
      color: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
      tab: 'matches',
    },
    {
      title: 'Classificados',
      value: qualifiedCount,
      subtitle: 'Vagas avançando para o mata-mata',
      emoji: '🏆',
      color: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
      tab: 'standings',
    },
  ]

  return (
    <div
      style={{
        display: 'grid',
        gap: '22px',
      }}
    >
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        {cards.map((card) => (
          <button
            key={card.title}
            type="button"
            onClick={() => onGoToTab?.(card.tab)}
            style={{
              border: 'none',
              borderRadius: '24px',
              padding: '20px',
              color: '#fff',
              background: card.color,
              cursor: 'pointer',
              textAlign: 'left',
              boxShadow: '0 16px 34px rgba(15, 23, 42, 0.16)',
              display: 'grid',
              gap: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <span
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '16px',
                  background: 'rgba(255,255,255,0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                }}
              >
                {card.emoji}
              </span>

              <span
                style={{
                  fontSize: '34px',
                  fontWeight: 900,
                  lineHeight: 1,
                }}
              >
                {card.value}
              </span>
            </div>

            <div style={{ display: 'grid', gap: '6px' }}>
              <span
                style={{
                  fontSize: '15px',
                  fontWeight: 900,
                  lineHeight: 1.2,
                }}
              >
                {card.title}
              </span>

              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.84)',
                  lineHeight: 1.45,
                }}
              >
                {card.subtitle}
              </span>
            </div>
          </button>
        ))}
      </section>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(320px, 0.8fr)',
          gap: '18px',
        }}
      >
        <div
          style={{
            background: '#ffffff',
            borderRadius: '24px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
            padding: '22px',
            display: 'grid',
            gap: '18px',
          }}
        >
          <SectionTitle
            title="Resumo do torneio"
            subtitle="Visão rápida do evento, formato e andamento geral."
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            <InfoCard label="Torneio" value={tournament?.name || 'Não informado'} />
            <InfoCard label="Arena" value={arena?.name || 'Não informada'} />
            <InfoCard label="Categoria" value={category?.name || 'Não informada'} />
            <InfoCard
              label="Formato"
              value={getTournamentModeLabel(tournament?.mode)}
            />
            <InfoCard
              label="Data"
              value={tournament?.event_date ? formatDate(tournament.event_date) : 'Sem data'}
            />
            <InfoCard label="Fase atual" value={stage?.name || 'Não definida'} />
          </div>

          <div
            style={{
              background: '#f8fafc',
              borderRadius: '20px',
              border: '1px solid #e2e8f0',
              padding: '18px',
              display: 'grid',
              gap: '10px',
            }}
          >
            <span
              style={{
                fontSize: '13px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 800,
                color: '#64748b',
              }}
            >
              Leitura rápida
            </span>

            <ul
              style={{
                margin: 0,
                paddingLeft: '18px',
                color: '#0f172a',
                display: 'grid',
                gap: '10px',
                lineHeight: 1.55,
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              <li>
                O torneio está configurado no formato{' '}
                <strong>{getTournamentModeLabel(tournament?.mode)}</strong>.
              </li>
              <li>
                Há {confirmedParticipants.length} participante(s) ativo(s) e {groups.length}{' '}
                grupo(s) criado(s).
              </li>
              <li>
                Foram registradas {matches.length} partida(s), com {completedMatches.length}{' '}
                finalizada(s).
              </li>
              <li>
                O mata-mata está atualmente em: {currentKnockoutLabel}.
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gap: '18px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
              padding: '22px',
              display: 'grid',
              gap: '16px',
            }}
          >
            <SectionTitle
              title="Andamento"
              subtitle="Situação atual da competição."
            />

            <StatusRow
              label="Status"
              value={tournament?.status || 'draft'}
              tone={getStatusTone(tournament?.status).tone}
              background={getStatusTone(tournament?.status).background}
            />
            <StatusRow
              label="Etapa"
              value={stage?.name || 'Sem etapa'}
              tone="#1d4ed8"
              background="#dbeafe"
            />
            <StatusRow
              label="Mata-mata"
              value={currentKnockoutLabel}
              tone="#c2410c"
              background="#ffedd5"
            />
            <StatusRow
              label="Ranking"
              value={standings.length ? `${standings.length} posição(ões)` : 'Ainda não gerado'}
              tone="#7c3aed"
              background="#ede9fe"
            />
          </div>

          <div
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
              padding: '22px',
              display: 'grid',
              gap: '14px',
            }}
          >
            <SectionTitle
              title="Atalhos"
              subtitle="Acesso rápido para as áreas mais usadas."
            />

            <ActionButton
              emoji="👥"
              title="Ver inscritos"
              subtitle="Conferir atletas ou duplas cadastradas"
              onClick={() => onGoToTab?.('participants')}
            />
            <ActionButton
              emoji="🧩"
              title="Abrir grupos"
              subtitle="Visualizar distribuição e classificação"
              onClick={() => onGoToTab?.('groups')}
            />
            <ActionButton
              emoji="🎾"
              title="Abrir partidas"
              subtitle="Gerenciar resultados e andamento"
              onClick={() => onGoToTab?.('matches')}
            />
            <ActionButton
              emoji="🔥"
              title="Abrir mata-mata"
              subtitle="Conferir chaves e confrontos eliminatórios"
              onClick={() => onGoToTab?.('knockout')}
            />
          </div>
        </div>
      </section>
    </div>
  )
}

function SectionTitle({ title, subtitle }) {
  return (
    <div style={{ display: 'grid', gap: '4px' }}>
      <h2
        style={{
          margin: 0,
          fontSize: '20px',
          fontWeight: 900,
          color: '#0f172a',
          lineHeight: 1.2,
        }}
      >
        {title}
      </h2>
      <p
        style={{
          margin: 0,
          fontSize: '14px',
          color: '#64748b',
          lineHeight: 1.5,
          fontWeight: 600,
        }}
      >
        {subtitle}
      </p>
    </div>
  )
}

function InfoCard({ label, value }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        borderRadius: '18px',
        border: '1px solid #e2e8f0',
        padding: '16px',
        display: 'grid',
        gap: '6px',
      }}
    >
      <span
        style={{
          fontSize: '12px',
          fontWeight: 800,
          color: '#64748b',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '15px',
          fontWeight: 800,
          color: '#0f172a',
          lineHeight: 1.35,
        }}
      >
        {value}
      </span>
    </div>
  )
}

function StatusRow({ label, value, tone, background }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '14px 16px',
        borderRadius: '18px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
      }}
    >
      <span
        style={{
          fontSize: '14px',
          fontWeight: 800,
          color: '#334155',
        }}
      >
        {label}
      </span>

      <span
        style={{
          padding: '8px 12px',
          borderRadius: '999px',
          background,
          color: tone,
          fontSize: '12px',
          fontWeight: 900,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        {value}
      </span>
    </div>
  )
}

function ActionButton({ emoji, title, subtitle, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: '1px solid #e2e8f0',
        background: '#f8fafc',
        borderRadius: '18px',
        padding: '16px',
        cursor: 'pointer',
        textAlign: 'left',
        display: 'grid',
        gridTemplateColumns: '46px 1fr',
        gap: '14px',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: '46px',
          height: '46px',
          borderRadius: '14px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '22px',
        }}
      >
        {emoji}
      </div>

      <div style={{ display: 'grid', gap: '4px' }}>
        <span
          style={{
            fontSize: '14px',
            fontWeight: 900,
            color: '#0f172a',
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: '#64748b',
            lineHeight: 1.4,
          }}
        >
          {subtitle}
        </span>
      </div>
    </button>
  )
}

function getStatusTone(status) {
  const normalized = String(status || '').toLowerCase()

  if (normalized === 'published') {
    return {
      tone: '#166534',
      background: '#dcfce7',
    }
  }

  if (normalized === 'in_progress') {
    return {
      tone: '#1d4ed8',
      background: '#dbeafe',
    }
  }

  if (normalized === 'finished') {
    return {
      tone: '#92400e',
      background: '#fef3c7',
    }
  }

  return {
    tone: '#475569',
    background: '#e2e8f0',
  }
}