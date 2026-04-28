import { useMemo } from 'react'

export default function TournamentKnockout({
  knockoutMatches = [],
  onOpenMatch,
  onSetResult,
}) {
  const rounds = useMemo(() => {
    const roundMap = {}

    knockoutMatches.forEach((match) => {
      const round = match?.round || 1
      if (!roundMap[round]) roundMap[round] = []
      roundMap[round].push(match)
    })

    return Object.entries(roundMap)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([round, matches]) => ({
        round: Number(round),
        matches: matches.sort((a, b) => (a?.order || 0) - (b?.order || 0)),
      }))
  }, [knockoutMatches])

  return (
    <div
      style={{
        padding: '20px 0',
        overflowX: 'auto',
      }}
    >
      {rounds.length === 0 ? (
        <EmptyState />
      ) : (
        <div
          style={{
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start',
            minWidth: 'max-content',
            padding: '0 20px',
          }}
        >
          {rounds.map((round) => (
            <div key={round.round} style={{ display: 'grid', gap: '15px' }}>
              <div
                style={{
                  background: '#0f172a',
                  color: '#fff',
                  padding: '10px 20px',
                  borderRadius: '12px',
                  fontWeight: 900,
                  fontSize: '14px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {getRoundName(round.round, rounds.length)}
              </div>

              <div style={{ display: 'grid', gap: '12px' }}>
                {round.matches.map((match) => (
                  <MatchBox
                    key={match?.id}
                    match={match}
                    onOpen={() => onOpenMatch?.(match)}
                    onSetResult={() => onSetResult?.(match)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function MatchBox({ match, onOpen, onSetResult }) {
  const isFinished = match?.status === 'finished'

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '12px',
        width: '240px',
        display: 'grid',
        gap: '8px',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '10px', fontWeight: 900, color: '#94a3b8' }}>
          #{match?.order || 0}
        </span>
        {isFinished ? (
          <span style={{ fontSize: '10px', fontWeight: 900, color: '#166534', background: '#dcfce7', padding: '2px 6px', borderRadius: '4px' }}>
            Final
          </span>
        ) : null}
      </div>

      <div style={{ display: 'grid', gap: '4px' }}>
        <TeamRow
          name={match?.team_a_name || 'Lado A'}
          score={match?.score_a}
          winner={match?.winner === 'a'}
        />
        <TeamRow
          name={match?.team_b_name || 'Lado B'}
          score={match?.score_b}
          winner={match?.winner === 'b'}
        />
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
        <button type="button" onClick={onOpen} style={actionStyle}>Abrir</button>
        <button type="button" onClick={onSetResult} style={actionStyle}>Placar</button>
      </div>
    </div>
  )
}

function TeamRow({ name, score, winner }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
      <span style={{ fontSize: '14px', fontWeight: winner ? 900 : 600, color: winner ? '#0f172a' : '#475569' }}>
        {name}
      </span>
      <span style={{ fontSize: '14px', fontWeight: 900, color: winner ? '#0f172a' : '#94a3b8' }}>
        {score ?? '-'}
      </span>
    </div>
  )
}

function getRoundName(round, total) {
  if (round === total) return 'Final'
  if (round === total - 1) return 'Semifinal'
  if (round === total - 2) return 'Quartas'
  return `Rodada ${round}`
}

function EmptyState() {
  return (
    <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>
      Mata-mata ainda não gerado.
    </div>
  )
}

const actionStyle = {
  flex: 1,
  border: '1px solid #e2e8f0',
  background: '#f8fafc',
  borderRadius: '8px',
  padding: '6px',
  fontSize: '11px',
  fontWeight: 800,
  cursor: 'pointer',
}