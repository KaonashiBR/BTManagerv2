import { useMemo, useState } from 'react'
import { formatPercentage, sortStandings } from '../../lib/tournament-utils'

export default function TournamentStandings({
  standings = [],
  groups = [],
  onOpenParticipant,
  onOpenGroup,
  onRefresh,
}) {
  const [groupFilter, setGroupFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filteredStandings = useMemo(() => {
    const term = search.trim().toLowerCase()

    const base = standings.filter((row) => {
      const participantName = String(row?.participant_name || row?.name || '').toLowerCase()
      const groupId = String(row?.group_id || '')
      const groupMatches = groupFilter === 'all' || groupId === groupFilter
      const queryMatches = !term || participantName.includes(term)
      return groupMatches && queryMatches
    })

    return sortStandings(base)
  }, [standings, groupFilter, search])

  const totals = useMemo(() => {
    const wins = filteredStandings.reduce((sum, row) => sum + Number(row?.wins || 0), 0)
    const losses = filteredStandings.reduce((sum, row) => sum + Number(row?.losses || 0), 0)
    const gamesWon = filteredStandings.reduce((sum, row) => sum + Number(row?.games_won || 0), 0)

    return {
      total: filteredStandings.length,
      wins,
      losses,
      gamesWon,
    }
  }, [filteredStandings])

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
              Classificação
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
              Acompanhe ranking, vitórias, saldo e percentuais de desempenho.
            </p>
          </div>

          <button type="button" onClick={onRefresh} style={secondaryButtonStyle}>
            Atualizar
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
          }}
        >
          <MetricCard label="Atletas" value={totals.total} tone="#1d4ed8" background="#dbeafe" />
          <MetricCard label="Vitórias" value={totals.wins} tone="#166534" background="#dcfce7" />
          <MetricCard label="Derrotas" value={totals.losses} tone="#b91c1c" background="#fee2e2" />
          <MetricCard
            label="Games vencidos"
            value={totals.gamesWon}
            tone="#92400e"
            background="#fef3c7"
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 220px',
            gap: '12px',
          }}
        >
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar participante"
            style={inputStyle}
          />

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
        }}
      >
        {filteredStandings.length === 0 ? (
          <EmptyState />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                minWidth: '960px',
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Pos', 'Participante', 'Grupo', 'J', 'V', 'D', 'Games V', '% V', '% G', 'Ações'].map(
                    (header) => (
                      <th key={header} style={tableHeadStyle}>
                        {header}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {filteredStandings.map((row, index) => {
                  const group = groups.find((item) => item?.id === row?.group_id)
                  const position = index + 1

                  return (
                    <tr
                      key={row?.id || `${row?.participant_name || 'row'}-${index}`}
                      style={{
                        background: position <= 3 ? '#fffaf0' : '#ffffff',
                      }}
                    >
                      <td style={tableCellStyle}>
                        <PositionBadge position={position} />
                      </td>
                      <td style={tableCellStrongStyle}>
                        {row?.participant_name || row?.name || 'Sem nome'}
                      </td>
                      <td style={tableCellStyle}>
                        {group?.name || 'Sem grupo'}
                      </td>
                      <td style={tableCellStyle}>{row?.matches_played ?? 0}</td>
                      <td style={tableCellStyle}>{row?.wins ?? 0}</td>
                      <td style={tableCellStyle}>{row?.losses ?? 0}</td>
                      <td style={tableCellStyle}>{row?.games_won ?? 0}</td>
                      <td style={tableCellStyle}>
                        {formatPercentage(row?.wins_percentage ?? row?.win_rate ?? 0)}
                      </td>
                      <td style={tableCellStyle}>
                        {formatPercentage(row?.games_percentage ?? row?.game_rate ?? 0)}
                      </td>
                      <td style={tableCellStyle}>
                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <ActionButton
                            label="Abrir"
                            onClick={() => onOpenParticipant?.(row)}
                          />
                          <ActionButton
                            label="Grupo"
                            onClick={() => onOpenGroup?.(group)}
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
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

function PositionBadge({ position }) {
  const tone =
    position === 1 ? { bg: '#fef3c7', text: '#92400e' } :
    position === 2 ? { bg: '#e2e8f0', text: '#475569' } :
    position === 3 ? { bg: '#ffedd5', text: '#c2410c' } :
    { bg: '#dbeafe', text: '#1d4ed8' }

  return (
    <span
      style={{
        minWidth: '34px',
        height: '34px',
        borderRadius: '999px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: tone.bg,
        color: tone.text,
        fontSize: '13px',
        fontWeight: 900,
      }}
    >
      {position}
    </span>
  )
}

function ActionButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={actionButtonStyle}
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
        🏆
      </div>

      <h3
        style={{
          margin: 0,
          fontSize: '18px',
          fontWeight: 900,
          color: '#0f172a',
        }}
      >
        Nenhuma classificação disponível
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
        A classificação será exibida assim que os grupos e partidas forem consolidados.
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

const tableHeadStyle = {
  padding: '14px 12px',
  textAlign: 'left',
  fontSize: '12px',
  fontWeight: 900,
  color: '#475569',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  borderBottom: '1px solid #e2e8f0',
}

const tableCellStyle = {
  padding: '14px 12px',
  fontSize: '14px',
  fontWeight: 700,
  color: '#334155',
  borderBottom: '1px solid #e2e8f0',
}

const tableCellStrongStyle = {
  ...tableCellStyle,
  color: '#0f172a',
  fontWeight: 900,
}

const secondaryButtonStyle = {
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  color: '#0f172a',
  borderRadius: '14px',
  padding: '12px 16px',
  fontSize: '14px',
  fontWeight: 800,
  cursor: 'pointer',
}

const actionButtonStyle = {
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  color: '#0f172a',
  borderRadius: '12px',
  padding: '8px 10px',
  fontSize: '12px',
  fontWeight: 800,
  cursor: 'pointer',
}