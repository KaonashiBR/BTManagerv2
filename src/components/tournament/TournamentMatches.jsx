import { useMemo, useState } from 'react'
import { formatDateTime, getMatchStatusLabel } from '../../lib/tournament-utils'

export default function TournamentMatches({
  matches = [],
  groups = [],
  onCreateMatch,
  onEditMatch,
  onDeleteMatch,
  onOpenMatch,
  onSetResult,
}) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [groupFilter, setGroupFilter] = useState('all')

  const filteredMatches = useMemo(() => {
    const term = query.trim().toLowerCase()

    return matches.filter((match) => {
      const teamA = String(match?.team_a_name || match?.player_a_name || '').toLowerCase()
      const teamB = String(match?.team_b_name || match?.player_b_name || '').toLowerCase()
      const court = String(match?.court_name || '').toLowerCase()
      const groupId = String(match?.group_id || '')
      const status = String(match?.status || 'scheduled').toLowerCase()

      const matchesQuery =
        !term ||
        teamA.includes(term) ||
        teamB.includes(term) ||
        court.includes(term)

      const matchesStatus =
        statusFilter === 'all' || status === statusFilter

      const matchesGroup =
        groupFilter === 'all' || groupId === groupFilter

      return matchesQuery && matchesStatus && matchesGroup
    })
  }, [matches, query, statusFilter, groupFilter])

  const summary = useMemo(() => {
    const scheduled = matches.filter((item) => item?.status === 'scheduled').length
    const live = matches.filter((item) => item?.status === 'live').length
    const finished = matches.filter((item) => item?.status === 'finished').length

    return {
      total: matches.length,
      scheduled,
      live,
      finished,
    }
  }, [matches])

  return (
    <div
      style={{
        display: 'grid',
        gap: '18px',
      }}
    >
      <section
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
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'grid', gap: '4px' }}>
            <h2
              style={{
                margin: 0,
                fontSize: '20px',
                fontWeight: 900,
                color: '#0f172a',
              }}
            >
              Partidas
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
              Controle agendamentos, resultados e andamento dos confrontos.
            </p>
          </div>

          <button type="button" onClick={onCreateMatch} style={primaryButtonStyle}>
            + Nova partida
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
          }}
        >
          <MetricCard label="Total" value={summary.total} tone="#1d4ed8" background="#dbeafe" />
          <MetricCard
            label="Agendadas"
            value={summary.scheduled}
            tone="#92400e"
            background="#fef3c7"
          />
          <MetricCard label="Ao vivo" value={summary.live} tone="#b91c1c" background="#fee2e2" />
          <MetricCard
            label="Finalizadas"
            value={summary.finished}
            tone="#166534"
            background="#dcfce7"
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 180px 180px',
            gap: '12px',
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por dupla, atleta ou quadra"
            style={inputStyle}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            style={inputStyle}
          >
            <option value="all">Todos os status</option>
            <option value="scheduled">Agendada</option>
            <option value="live">Ao vivo</option>
            <option value="finished">Finalizada</option>
          </select>

          <select
            value={groupFilter}
            onChange={(event) => setGroupFilter(event.target.value)}
            style={inputStyle}
          >
            <option value="all">Todos os grupos</option>
            {groups.map((group, index) => (
              <option key={group?.id || `${group?.name || 'group'}-${index}`} value={group?.id}>
                {group?.name || `Grupo ${index + 1}`}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section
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
        {filteredMatches.length === 0 ? (
          <EmptyState />
        ) : (
          <div
            style={{
              display: 'grid',
              gap: '12px',
            }}
          >
            {filteredMatches.map((match, index) => (
              <MatchCard
                key={match?.id || `match-${index}`}
                match={match}
                group={groups.find((group) => group?.id === match?.group_id)}
                onOpen={() => onOpenMatch?.(match)}
                onEdit={() => onEditMatch?.(match)}
                onDelete={() => onDeleteMatch?.(match)}
                onSetResult={() => onSetResult?.(match)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function MatchCard({ match, group, onOpen, onEdit, onDelete, onSetResult }) {
  const status = String(match?.status || 'scheduled').toLowerCase()
  const scoreA = match?.score_a ?? '-'
  const scoreB = match?.score_b ?? '-'

  return (
    <article
      style={{
        border: '1px solid #e2e8f0',
        background: '#ffffff',
        borderRadius: '20px',
        padding: '18px',
        display: 'grid',
        gap: '16px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'grid', gap: '8px' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <StatusBadge status={status} />
            <MetaBadge label={group?.name || 'Sem grupo'} />
            <MetaBadge label={match?.court_name || 'Sem quadra'} />
          </div>

          <span
            style={{
              fontSize: '13px',
              color: '#64748b',
              fontWeight: 700,
            }}
          >
            {match?.scheduled_at ? formatDateTime(match.scheduled_at) : 'Sem horário definido'}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <ActionButton label="Abrir" onClick={onOpen} />
          <ActionButton label="Editar" onClick={onEdit} />
          <ActionButton
            label="Resultado"
            onClick={onSetResult}
            tone="#166534"
            background="#dcfce7"
          />
          <ActionButton
            label="Excluir"
            onClick={onDelete}
            tone="#b91c1c"
            background="#fee2e2"
          />
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 120px 1fr',
          gap: '14px',
          alignItems: 'center',
        }}
      >
        <TeamBox
          name={match?.team_a_name || match?.player_a_name || 'Lado A'}
          align="left"
        />

        <div
          style={{
            display: 'grid',
            gap: '8px',
            justifyItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '12px 14px',
            }}
          >
            <span
              style={{
                fontSize: '24px',
                fontWeight: 900,
                color: '#0f172a',
                minWidth: '28px',
                textAlign: 'center',
              }}
            >
              {scoreA}
            </span>
            <span
              style={{
                fontSize: '13px',
                fontWeight: 900,
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              VS
            </span>
            <span
              style={{
                fontSize: '24px',
                fontWeight: 900,
                color: '#0f172a',
                minWidth: '28px',
                textAlign: 'center',
              }}
            >
              {scoreB}
            </span>
          </div>

          <span
            style={{
              fontSize: '12px',
              color: '#64748b',
              fontWeight: 700,
            }}
          >
            {getMatchStatusLabel(status)}
          </span>
        </div>

        <TeamBox
          name={match?.team_b_name || match?.player_b_name || 'Lado B'}
          align="right"
        />
      </div>
    </article>
  )
}

function TeamBox({ name, align }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '18px',
        padding: '16px',
        minHeight: '82px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: align === 'right' ? 'flex-end' : 'flex-start',
        textAlign: align,
      }}
    >
      <span
        style={{
          fontSize: '15px',
          fontWeight: 900,
          color: '#0f172a',
          lineHeight: 1.35,
        }}
      >
        {name}
      </span>
    </div>
  )
}

function MetricCard({ label, value, tone, background }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '18px',
        padding: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <div style={{ display: 'grid', gap: '4px' }}>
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
            fontSize: '24px',
            fontWeight: 900,
            color: '#0f172a',
            lineHeight: 1,
          }}
        >
          {value}
        </span>
      </div>

      <span
        style={{
          minWidth: '46px',
          height: '46px',
          borderRadius: '16px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background,
          color: tone,
          fontSize: '14px',
          fontWeight: 900,
        }}
      >
        ●
      </span>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    scheduled: { label: 'Agendada', tone: '#92400e', background: '#fef3c7' },
    live: { label: 'Ao vivo', tone: '#b91c1c', background: '#fee2e2' },
    finished: { label: 'Finalizada', tone: '#166534', background: '#dcfce7' },
  }

  const current = map[status] || { label: 'Pendente', tone: '#475569', background: '#e2e8f0' }

  return (
    <span
      style={{
        padding: '7px 10px',
        borderRadius: '999px',
        background: current.background,
        color: current.tone,
        fontSize: '12px',
        fontWeight: 900,
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
      }}
    >
      {current.label}
    </span>
  )
}

function MetaBadge({ label }) {
  return (
    <span
      style={{
        padding: '7px 10px',
        borderRadius: '999px',
        background: '#f1f5f9',
        color: '#334155',
        fontSize: '12px',
        fontWeight: 800,
      }}
    >
      {label}
    </span>
  )
}

function ActionButton({ label, onClick, tone = '#334155', background = '#f1f5f9' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: '1px solid #e2e8f0',
        background,
        color: tone,
        borderRadius: '12px',
        padding: '10px 12px',
        fontSize: '13px',
        fontWeight: 800,
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  )
}

function EmptyState() {
  return (
    <div
      style={{
        border: '1px dashed #cbd5e1',
        borderRadius: '22px',
        padding: '32px',
        background: '#f8fafc',
        display: 'grid',
        gap: '12px',
        justifyItems: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '62px',
          height: '62px',
          borderRadius: '20px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '30px',
        }}
      >
        🎾
      </div>

      <h3
        style={{
          margin: 0,
          fontSize: '18px',
          fontWeight: 900,
          color: '#0f172a',
        }}
      >
        Nenhuma partida encontrada
      </h3>

      <p
        style={{
          margin: 0,
          maxWidth: '42ch',
          fontSize: '14px',
          lineHeight: 1.55,
          color: '#64748b',
          fontWeight: 600,
        }}
      >
        Ajuste os filtros ou cadastre novas partidas para iniciar a grade de confrontos.
      </p>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  borderRadius: '14px',
  padding: '12px 14px',
  fontSize: '14px',
  fontWeight: 600,
  color: '#0f172a',
  outline: 'none',
}

const primaryButtonStyle = {
  border: 'none',
  background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
  color: '#ffffff',
  borderRadius: '14px',
  padding: '12px 16px',
  fontSize: '14px',
  fontWeight: 900,
  cursor: 'pointer',
  boxShadow: '0 12px 24px rgba(249, 115, 22, 0.24)',
}