export function slugify(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`
}

export function formatDate(dateString) {
  if (!dateString) return 'Sem data'
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('pt-BR')
}

export function getTournamentModeLabel(mode = '') {
  const map = {
    individual: 'Individual',
    fixed_pairs: 'Duplas fixas',
    mixed: 'Misto',
  }

  return map[mode] || mode || 'Não definido'
}

export function getStageLabel(stageType = '') {
  const map = {
    groups: 'Fase de grupos',
    knockout: 'Mata-mata',
    finals: 'Finais',
  }

  return map[stageType] || stageType || 'Etapa'
}

export function getMatchStatusLabel(status = '') {
  const map = {
    pending: 'Pendente',
    live: 'Ao vivo',
    finished: 'Finalizada',
  }

  return map[status] || status || 'Pendente'
}

export function getPublicStatusBadge(status = '') {
  const map = {
    pending: {
      label: 'Pendente',
      background: '#e2e8f0',
      color: '#334155',
    },
    live: {
      label: 'Ao vivo',
      background: '#fee2e2',
      color: '#b91c1c',
    },
    finished: {
      label: 'Finalizada',
      background: '#dcfce7',
      color: '#166534',
    },
  }

  return (
    map[status] || {
      label: 'Pendente',
      background: '#e2e8f0',
      color: '#334155',
    }
  )
}

export function mergeTournamentSettings(settings = {}) {
  return {
    allow_individual_registration: true,
    allow_team_registration: true,
    group_mode_enabled: true,
    knockout_mode_enabled: true,
    scoring_type: 'games',
    group_best_of: 1,
    knockout_best_of: 1,
    group_target_games: 6,
    knockout_target_games: 6,
    ...settings,
  }
}

export function getCategoryColor(categoryName = '') {
  const name = String(categoryName).toLowerCase()

  if (name.includes('masc')) {
    return {
      bg: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      soft: '#dbeafe',
      text: '#1e3a8a',
      border: '#93c5fd',
    }
  }

  if (name.includes('fem')) {
    return {
      bg: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
      soft: '#fce7f3',
      text: '#9d174d',
      border: '#f9a8d4',
    }
  }

  if (name.includes('mista')) {
    return {
      bg: 'linear-gradient(135deg, #2563eb 0%, #ec4899 100%)',
      soft: '#f3e8ff',
      text: '#6b21a8',
      border: '#d8b4fe',
    }
  }

  return {
    bg: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
    soft: '#ffedd5',
    text: '#9a3412',
    border: '#fdba74',
  }
}

export function toParticipantOptions(participants = []) {
  return participants.map((participant) => ({
    value: participant.id,
    label: participant.name,
  }))
}

export function toTeamOptions(teams = [], participants = []) {
  const participantMap = new Map(participants.map((participant) => [participant.id, participant]))

  return teams.map((team) => ({
    value: team.id,
    label: buildTeamName(team, participantMap),
  }))
}

export function buildTeamName(team, participantMap = new Map()) {
  if (!team) return 'Equipe'

  const player1 = participantMap.get(team.player_1_id)?.name
  const player2 = participantMap.get(team.player_2_id)?.name

  if (team.name && team.name.trim()) return team.name
  if (player1 || player2) return [player1, player2].filter(Boolean).join(' / ')
  return 'Equipe'
}

export function sortStandings(a, b) {
  if (b.win_pct !== a.win_pct) return b.win_pct - a.win_pct
  if (b.game_pct !== a.game_pct) return b.game_pct - a.game_pct
  if (b.saldo !== a.saldo) return b.saldo - a.saldo
  if (b.games_won !== a.games_won) return b.games_won - a.games_won
  return a.name.localeCompare(b.name, 'pt-BR')
}

export function buildStandingRows({
  participants = [],
  teams = [],
  matches = [],
  stageId = '',
  groupId = '',
  mode = 'fixed_pairs',
}) {
  const scopedMatches = matches.filter(
    (match) =>
      match.stage_id === stageId &&
      match.group_id === groupId &&
      match.status === 'finished'
  )

  if (mode === 'individual') {
    const rows = participants
      .filter((participant) => participant.group_id === groupId)
      .map((participant) => ({
        id: participant.id,
        name: participant.name,
        wins: 0,
        losses: 0,
        matches_played: 0,
        games_won: 0,
        games_lost: 0,
        win_pct: 0,
        game_pct: 0,
        saldo: 0,
      }))

    const rowMap = new Map(rows.map((row) => [row.id, row]))

    scopedMatches.forEach((match) => {
      const sideAPlayers = [
        match.side_a_player_1_id,
        match.side_a_player_2_id,
      ].filter(Boolean)

      const sideBPlayers = [
        match.side_b_player_1_id,
        match.side_b_player_2_id,
      ].filter(Boolean)

      const scoreA = Number(match.side_a_score || 0)
      const scoreB = Number(match.side_b_score || 0)
      const aWins = scoreA > scoreB
      const bWins = scoreB > scoreA

      sideAPlayers.forEach((id) => {
        const row = rowMap.get(id)
        if (!row) return
        row.matches_played += 1
        row.games_won += scoreA
        row.games_lost += scoreB
        if (aWins) row.wins += 1
        if (bWins) row.losses += 1
      })

      sideBPlayers.forEach((id) => {
        const row = rowMap.get(id)
        if (!row) return
        row.matches_played += 1
        row.games_won += scoreB
        row.games_lost += scoreA
        if (bWins) row.wins += 1
        if (aWins) row.losses += 1
      })
    })

    return rows
      .map((row) => {
        const gamesPlayed = row.games_won + row.games_lost
        return {
          ...row,
          saldo: row.games_won - row.games_lost,
          win_pct: row.matches_played ? row.wins / row.matches_played : 0,
          game_pct: gamesPlayed ? row.games_won / gamesPlayed : 0,
        }
      })
      .sort(sortStandings)
  }

  const rows = teams
    .filter((team) => team.group_id === groupId)
    .map((team) => ({
      id: team.id,
      name: team.name || 'Equipe',
      wins: 0,
      losses: 0,
      matches_played: 0,
      games_won: 0,
      games_lost: 0,
      win_pct: 0,
      game_pct: 0,
      saldo: 0,
    }))

  const rowMap = new Map(rows.map((row) => [row.id, row]))

  scopedMatches.forEach((match) => {
    const rowA = rowMap.get(match.side_a_team_id)
    const rowB = rowMap.get(match.side_b_team_id)
    const scoreA = Number(match.side_a_score || 0)
    const scoreB = Number(match.side_b_score || 0)

    if (rowA) {
      rowA.matches_played += 1
      rowA.games_won += scoreA
      rowA.games_lost += scoreB
      if (scoreA > scoreB) rowA.wins += 1
      if (scoreB > scoreA) rowA.losses += 1
    }

    if (rowB) {
      rowB.matches_played += 1
      rowB.games_won += scoreB
      rowB.games_lost += scoreA
      if (scoreB > scoreA) rowB.wins += 1
      if (scoreA > scoreB) rowB.losses += 1
    }
  })

  return rows
    .map((row) => {
      const gamesPlayed = row.games_won + row.games_lost
      return {
        ...row,
        saldo: row.games_won - row.games_lost,
        win_pct: row.matches_played ? row.wins / row.matches_played : 0,
        game_pct: gamesPlayed ? row.games_won / gamesPlayed : 0,
      }
    })
    .sort(sortStandings)
}

export function roundRobin(teams = []) {
  const list = [...teams]
  const hasBye = list.length % 2 !== 0

  if (hasBye) {
    list.push({ id: null, name: 'BYE' })
  }

  const rounds = []
  const n = list.length
  const totalRounds = n - 1
  const half = n / 2
  let arr = [...list]

  for (let round = 0; round < totalRounds; round += 1) {
    const pairings = []

    for (let i = 0; i < half; i += 1) {
      const teamA = arr[i]
      const teamB = arr[n - 1 - i]

      if (teamA?.id && teamB?.id) {
        pairings.push({
          sideA: teamA,
          sideB: teamB,
          round_number: round + 1,
        })
      }
    }

    rounds.push(pairings)

    const fixed = arr[0]
    const rest = arr.slice(1)
    rest.unshift(rest.pop())
    arr = [fixed, ...rest]
  }

  return rounds
}

export function generateKnockoutSeeds(rows = []) {
  return [...rows].map((row, index) => ({
    ...row,
    seed: index + 1,
  }))
}

export function buildKnockoutPairs(seeds = []) {
  const pairs = []
  const total = seeds.length

  for (let i = 0; i < Math.floor(total / 2); i += 1) {
    pairs.push({
      sideA: seeds[i],
      sideB: seeds[total - 1 - i],
    })
  }

  return pairs
}