import { useMemo, useState } from 'react'
import {
  formatPercentage,
  getQualifiedCount,
  sortStandings,
} from '../../lib/tournament-utils'

export default function TournamentGroups({
  groups = [],
  participants = [],
  standings = [],
  onCreateGroup,
  onAutoGenerateGroups,
  onEditGroup,
  onDeleteGroup,
  onMoveParticipant,
  onOpenGroupMatches,
}) {
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0]?.id || null)
  const [search, setSearch] = useState('')

  const selectedGroup =
    groups.find((group) => group?.id === selectedGroupId) || groups[0] || null

  const normalizedSearch = search.trim().toLowerCase()

  const filteredGroups = useMemo(() => {
    return groups.filter((group) => {
      if (!normalizedSearch) return true
      const name = String(group?.name || '').toLowerCase()
      return name.includes(normalizedSearch)
    })
  }, [groups, normalizedSearch])

  const selectedGroupParticipants = useMemo(() => {
    const items = selectedGroup?.participants || []
    const ranked = sortStandings(
      items.map((item) => ({
        ...item,
        wins_percentage: item?.wins_percentage ?? item?.win_rate ?? 0,
        games_percentage: item?.games_percentage ?? item?.game_rate ?? 0,
      }))
    )

    return ranked
  }, [selectedGroup])

  const ungroupedParticipants = useMemo(() => {
    const groupedIds = new Set()

    groups.forEach((group) => {
      ;(group?.participants || []).forEach((participant) => {
        if (participant?.id) groupedIds.add(participant.id)
      })
    })

    return participants.filter((participant) => !groupedIds.has(participant?.id))
  }, [groups, participants])

  const summary = {
    groups: groups.length,
    qualified: getQualifiedCount(groups),
    groupedParticipants: participants.length - ungroupedParticipants.length,
    reserveParticipants: ungroupedParticipants.length,
  }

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
              Grupos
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
              Organize participantes, acompanhe classificados e abra os jogos de cada grupo.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <button type="button" onClick={onCreateGroup} style={secondaryButtonStyle}>
              + Novo grupo
            </button>
            <button type="button" onClick={onAutoGenerateGroups} style={primaryButtonStyle}>
              ⚡ Gerar automático
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
          }}
        >
          <MetricCard label="Grupos" value={summary.groups} tone="#1d4ed8" background="#dbeafe" />
          <MetricCard
            label="Classificados"
            value={summary.qualified}
            tone="#166534"
            background="#dcfce7"
          />
          <MetricCard
            label="Nos grupos"
            value={summary.groupedParticipants}
            tone="#7c3aed"
            background="#ede9fe"
          />
          <MetricCard
            label="Reservas"
            value={summary.reserveParticipants}
            tone="#92400e"
            background="#fef3c7"
          />
        </div>
      </section>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: '320px minmax(0, 1fr)',
          gap: '18px',
        }}
      >
        <aside
          style={{
            background: '#ffffff',
            borderRadius: '24px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
            padding: '18px',
            display: 'grid',
            gap: '14px',
            alignSelf: 'start',
          }}
        >
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar grupo"
            style={inputStyle}
          />

          {filteredGroups.length === 0 ? (
            <EmptyBox
              emoji="🧩"
              title="Nenhum grupo encontrado"
              subtitle="Ajuste a busca ou crie um novo grupo."
            />
          ) : (
            <div
              style={{
                display: 'grid',
                gap: '10px',
              }}
            >
              {filteredGroups.map((group, index) => {
                const isActive = selectedGroup?.id === group?.id
                const participantCount = group?.participants?.length || 0
                const qualifiedCount = Number(group?.qualified_count || 0)

                return (
                  <button
                    key={group?.id || `${group?.name || 'group'}-${index}`}
                    type="button"
                    onClick={() => setSelectedGroupId(group?.id)}
                    style={{
                      border: isActive ? '2px solid #f97316' : '1px solid #e2e8f0',
                      background: isActive ? '#fff7ed' : '#f8fafc',
                      borderRadius: '18px',
                      padding: '14px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'grid',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '15px',
                          fontWeight: 900,
                          color: '#0f172a',
                        }}
                      >
                        {group?.name || `Grupo ${index + 1}`}
                      </span>

                      <span
                        style={{
                          padding: '6px 10px',
                          borderRadius: '999px',
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                          fontWeight: 900,
                          color: '#334155',
                        }}
                      >
                        {participantCount}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#64748b',
                      }}
                    >
                      <span>🏆 {qualifiedCount} classificam</span>
                      <span>👥 {participantCount} participantes</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          <div
            style={{
              borderTop: '1px solid #e2e8f0',
              paddingTop: '14px',
              display: 'grid',
              gap: '10px',
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: '14px',
                fontWeight: 900,
                color: '#334155',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Reservas
            </h3>

            {ungroupedParticipants.length === 0 ? (
              <span
                style={{
                  fontSize: '13px',
                  color: '#64748b',
                  fontWeight: 600,
                }}
              >
                Todos os participantes já estão distribuídos.
              </span>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gap: '8px',
                }}
              >
                {ungroupedParticipants.map((participant, index) => (
                  <div
                    key={participant?.id || `${participant?.name || 'reserve'}-${index}`}
                    style={{
                      border: '1px dashed #cbd5e1',
                      background: '#f8fafc',
                      borderRadius: '14px',
                      padding: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'grid', gap: '2px' }}>
                      <span
                        style={{
                          fontSize: '14px',
                          fontWeight: 800,
                          color: '#0f172a',
                        }}
                      >
                        {participant?.name || 'Sem nome'}
                      </span>
                      <span
                        style={{
                          fontSize: '12px',
                          color: '#64748b',
                          fontWeight: 600,
                        }}
                      >
                        {participant?.phone || 'Sem telefone'}
                      </span>
                    </div>

                    {selectedGroup ? (
                      <button
                        type="button"
                        onClick={() => onMoveParticipant?.(participant, selectedGroup)}
                        style={miniActionStyle}
                      >
                        Mover
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        <div
          style={{
            display: 'grid',
            gap: '18px',
          }}
        >
          {!selectedGroup ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
                padding: '28px',
              }}
            >
              <EmptyBox
                emoji="🏟️"
                title="Nenhum grupo selecionado"
                subtitle="Escolha um grupo ao lado para visualizar participantes e classificação."
              />
            </div>
          ) : (
            <>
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
                      {selectedGroup?.name || 'Grupo'}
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
                      Participantes, vagas e ações rápidas do grupo selecionado.
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenGroupMatches?.(selectedGroup)}
                      style={primaryButtonStyle}
                    >
                      🎾 Abrir partidas
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditGroup?.(selectedGroup)}
                      style={secondaryButtonStyle}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGroup?.(selectedGroup)}
                      style={dangerButtonStyle}
                    >
                      Excluir
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '12px',
                  }}
                >
                  <InfoBox label="Participantes" value={selectedGroupParticipants.length} />
                  <InfoBox
                    label="Classificam"
                    value={selectedGroup?.qualified_count || 0}
                  />
                  <InfoBox
                    label="Partidas"
                    value={selectedGroup?.matches_count || 0}
                  />
                  <InfoBox
                    label="Status"
                    value={selectedGroup?.status || 'Em montagem'}
                  />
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
                  gap: '16px',
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: '18px',
                    fontWeight: 900,
                    color: '#0f172a',
                  }}
                >
                  Participantes do grupo
                </h3>

                {selectedGroupParticipants.length === 0 ? (
                  <EmptyBox
                    emoji="👥"
                    title="Grupo vazio"
                    subtitle="Adicione participantes a este grupo para começar a classificação."
                  />
                ) : (
                  <div
                    style={{
                      overflowX: 'auto',
                    }}
                  >
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        minWidth: '760px',
                      }}
                    >
                      <thead>
                        <tr style={{ background: '#f8fafc' }}>
                          {['#', 'Participante', 'Vitórias', '% Vitórias', '% Games', 'Status'].map(
                            (header) => (
                              <th
                                key={header}
                                style={tableHeadStyle}
                              >
                                {header}
                              </th>
                            )
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedGroupParticipants.map((participant, index) => {
                          const qualifiedCount = Number(selectedGroup?.qualified_count || 0)
                          const isQualified = index < qualifiedCount

                          return (
                            <tr key={participant?.id || `${participant?.name || 'row'}-${index}`}>
                              <td style={tableCellStyle}>{index + 1}</td>
                              <td style={tableCellStyleStrong}>{participant?.name || 'Sem nome'}</td>
                              <td style={tableCellStyle}>{participant?.wins || 0}</td>
                              <td style={tableCellStyle}>
                                {formatPercentage(
                                  participant?.wins_percentage ?? participant?.win_rate ?? 0
                                )}
                              </td>
                              <td style={tableCellStyle}>
                                {formatPercentage(
                                  participant?.games_percentage ?? participant?.game_rate ?? 0
                                )}
                              </td>
                              <td style={tableCellStyle}>
                                <span
                                  style={{
                                    padding: '6px 10px',
                                    borderRadius: '999px',
                                    background: isQualified ? '#dcfce7' : '#e2e8f0',
                                    color: isQualified ? '#166534' : '#475569',
                                    fontSize: '12px',
                                    fontWeight: 900,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.04em',
                                  }}
                                >
                                  {isQualified ? 'Classificando' : 'Na disputa'}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section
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
                <h3
                  style={{
                    margin: 0,
                    fontSize: '18px',
                    fontWeight: 900,
                    color: '#0f172a',
                  }}
                >
                  Leitura geral
                </h3>

                <div
                  style={{
                    display: 'grid',
                    gap: '10px',
                  }}
                >
                  <ReadingRow
                    label="Grupo selecionado"
                    value={selectedGroup?.name || 'Não definido'}
                  />
                  <ReadingRow
                    label="Participantes ativos"
                    value={`${selectedGroupParticipants.length} atleta(s)`}
                  />
                  <ReadingRow
                    label="Vagas para mata-mata"
                    value={`${selectedGroup?.qualified_count || 0} vaga(s)`}
                  />
                  <ReadingRow
                    label="Ranking global disponível"
                    value={standings.length ? 'Sim' : 'Ainda não'}
                  />
                </div>
              </section>
            </>
          )}
        </div>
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

function InfoBox({ label, value }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '18px',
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
          fontWeight: 900,
          color: '#0f172a',
          lineHeight: 1.3,
        }}
      >
        {value}
      </span>
    </div>
  )
}

function EmptyBox({ emoji, title, subtitle }) {
  return (
    <div
      style={{
        border: '1px dashed #cbd5e1',
        background: '#f8fafc',
        borderRadius: '20px',
        padding: '24px',
        display: 'grid',
        gap: '10px',
        justifyItems: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '58px',
          height: '58px',
          borderRadius: '18px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
        }}
      >
        {emoji}
      </div>

      <h3
        style={{
          margin: 0,
          fontSize: '18px',
          fontWeight: 900,
          color: '#0f172a',
        }}
      >
        {title}
      </h3>

      <p
        style={{
          margin: 0,
          maxWidth: '40ch',
          color: '#64748b',
          fontSize: '14px',
          lineHeight: 1.55,
          fontWeight: 600,
        }}
      >
        {subtitle}
      </p>
    </div>
  )
}

function ReadingRow({ label, value }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        padding: '14px 16px',
        borderRadius: '16px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
      }}
    >
      <span
        style={{
          fontSize: '14px',
          fontWeight: 700,
          color: '#334155',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '14px',
          fontWeight: 900,
          color: '#0f172a',
          textAlign: 'right',
        }}
      >
        {value}
      </span>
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

const tableCellStyleStrong = {
  ...tableCellStyle,
  color: '#0f172a',
  fontWeight: 900,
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

const dangerButtonStyle = {
  border: '1px solid #fecaca',
  background: '#fff1f2',
  color: '#b91c1c',
  borderRadius: '14px',
  padding: '12px 16px',
  fontSize: '14px',
  fontWeight: 800,
  cursor: 'pointer',
}

const miniActionStyle = {
  border: '1px solid #fed7aa',
  background: '#fff7ed',
  color: '#c2410c',
  borderRadius: '12px',
  padding: '8px 10px',
  fontSize: '12px',
  fontWeight: 900,
  cursor: 'pointer',
}