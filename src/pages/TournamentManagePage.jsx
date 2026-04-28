import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import TournamentHeader from '../components/tournament/TournamentHeader'
import TournamentTabs from '../components/tournament/TournamentTabs'
import {
  buildKnockoutPairs,
  buildStandingRows,
  buildTeamName,
  formatDate,
  generateKnockoutSeeds,
  getCategoryColor,
  getMatchStatusLabel,
  getPublicStatusBadge,
  mergeTournamentSettings,
  roundRobin,
  toParticipantOptions,
  toTeamOptions,
} from '../lib/tournament-utils'

export default function TournamentManagePage() {
  const { id } = useParams()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  const [tournament, setTournament] = useState(null)
  const [arena, setArena] = useState(null)
  const [category, setCategory] = useState(null)
  const [stage, setStage] = useState(null)

  const [participants, setParticipants] = useState([])
  const [teams, setTeams] = useState([])
  const [groups, setGroups] = useState([])
  const [matches, setMatches] = useState([])

  const [participantName, setParticipantName] = useState('')
  const [participantPhone, setParticipantPhone] = useState('')

  const [teamName, setTeamName] = useState('')
  const [teamPlayer1, setTeamPlayer1] = useState('')
  const [teamPlayer2, setTeamPlayer2] = useState('')

  const [groupCount, setGroupCount] = useState(2)
  const [selectedGroupId, setSelectedGroupId] = useState('')

  const [matchStageFilter, setMatchStageFilter] = useState('all')
  const [matchGroupFilter, setMatchGroupFilter] = useState('all')
  const [selectedMatchId, setSelectedMatchId] = useState('')
  const [scoreA, setScoreA] = useState('')
  const [scoreB, setScoreB] = useState('')

  const [settings, setSettings] = useState(mergeTournamentSettings())

  async function loadAll() {
    setLoading(true)

    const { data: tournamentData, error: tournamentError } = await supabase
      .from('tournaments')
      .select(
        `
        *,
        arenas (*),
        categories (*)
      `
      )
      .eq('id', id)
      .maybeSingle()

    if (tournamentError) {
      alert('Erro ao carregar torneio: ' + tournamentError.message)
      setLoading(false)
      return
    }

    if (!tournamentData) {
      alert('Torneio não encontrado.')
      setLoading(false)
      return
    }

    setTournament(tournamentData)
    setArena(tournamentData.arenas || null)
    setCategory(tournamentData.categories || null)
    setSettings(mergeTournamentSettings(tournamentData.settings))

    const { data: stagesData } = await supabase
      .from('tournament_stages')
      .select('*')
      .eq('tournament_id', id)
      .order('order_index', { ascending: true })

    const stageList = stagesData || []

    if (stageList.length === 0) {
      const { data: insertedStage, error: insertStageError } = await supabase
        .from('tournament_stages')
        .insert({
          tournament_id: id,
          name: 'Fase de grupos',
          stage_type: 'groups',
          order_index: 1,
          is_active: true,
        })
        .select()
        .single()

      if (insertStageError) {
        alert('Erro ao criar fase inicial: ' + insertStageError.message)
        setLoading(false)
        return
      }

      setStage(insertedStage)
    } else {
      setStage(stageList.find((item) => item.is_active) || stageList[0])
    }

    const { data: participantsData, error: participantsError } = await supabase
      .from('tournament_participants')
      .select('*')
      .eq('tournament_id', id)
      .order('created_at', { ascending: false })

    if (participantsError) {
      alert('Erro ao carregar inscritos: ' + participantsError.message)
      setLoading(false)
      return
    }

    setParticipants(participantsData || [])

    const { data: teamsData, error: teamsError } = await supabase
      .from('tournament_teams')
      .select('*')
      .eq('tournament_id', id)
      .order('created_at', { ascending: false })

    if (teamsError) {
      alert('Erro ao carregar duplas: ' + teamsError.message)
      setLoading(false)
      return
    }

    setTeams(teamsData || [])

    const { data: groupsData, error: groupsError } = await supabase
      .from('tournament_groups')
      .select('*')
      .eq('tournament_id', id)
      .order('group_order', { ascending: true })

    if (groupsError) {
      alert('Erro ao carregar grupos: ' + groupsError.message)
      setLoading(false)
      return
    }

    const groupList = groupsData || []
    setGroups(groupList)
    setSelectedGroupId((prev) => prev || groupList[0]?.id || '')

    const { data: matchesData, error: matchesError } = await supabase
      .from('tournament_matches')
      .select('*')
      .eq('tournament_id', id)
      .order('match_order', { ascending: true })

    if (matchesError) {
      alert('Erro ao carregar partidas: ' + matchesError.message)
      setLoading(false)
      return
    }

    setMatches(matchesData || [])
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [id])

  const categoryTone = useMemo(() => getCategoryColor(category?.name), [category])

  const participantMap = useMemo(
    () => new Map(participants.map((participant) => [participant.id, participant])),
    [participants]
  )

  const groupRows = useMemo(() => {
    if (!stage || !groups.length) return []
    return groups.filter((item) => item.stage_id === stage.id)
  }, [groups, stage])

  const teamOptions = useMemo(() => toTeamOptions(teams, participants), [teams, participants])
  const participantOptions = useMemo(
    () => toParticipantOptions(participants),
    [participants]
  )

  const standings = useMemo(() => {
    if (!stage || !selectedGroupId) return []
    return buildStandingRows({
      participants,
      teams,
      matches,
      stageId: stage.id,
      groupId: selectedGroupId,
      mode: tournament?.mode || 'fixed_pairs',
    })
  }, [participants, teams, matches, stage, selectedGroupId, tournament])

  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      if (matchStageFilter !== 'all' && match.stage_id !== matchStageFilter) return false
      if (matchGroupFilter !== 'all' && match.group_id !== matchGroupFilter) return false
      return true
    })
  }, [matches, matchStageFilter, matchGroupFilter])

  const selectedMatch = useMemo(
    () => matches.find((match) => match.id === selectedMatchId) || null,
    [matches, selectedMatchId]
  )

  const counts = {
    participants: participants.length,
    groups: groups.length,
    matches: matches.length,
    standings: standings.length,
    knockout: matches.filter((item) => item.phase === 'knockout').length,
  }

  async function handleAddParticipant(e) {
    e.preventDefault()

    if (!participantName.trim()) {
      alert('Digite o nome do atleta.')
      return
    }

    setSaving(true)

    const { error } = await supabase.from('tournament_participants').insert({
      tournament_id: id,
      name: participantName.trim(),
      phone: participantPhone.trim(),
    })

    setSaving(false)

    if (error) {
      alert('Erro ao cadastrar atleta: ' + error.message)
      return
    }

    setParticipantName('')
    setParticipantPhone('')
    loadAll()
  }

  async function handleDeleteParticipant(participantId) {
    const confirmDelete = window.confirm('Excluir este atleta?')
    if (!confirmDelete) return

    const { error } = await supabase
      .from('tournament_participants')
      .delete()
      .eq('id', participantId)

    if (error) {
      alert('Erro ao excluir atleta: ' + error.message)
      return
    }

    loadAll()
  }

  async function handleAddTeam(e) {
    e.preventDefault()

    if (!teamPlayer1 || !teamPlayer2) {
      alert('Selecione os dois atletas da dupla.')
      return
    }

    if (teamPlayer1 === teamPlayer2) {
      alert('Selecione atletas diferentes.')
      return
    }

    setSaving(true)

    const fallbackName = `${participantMap.get(teamPlayer1)?.name || 'Atleta 1'} / ${
      participantMap.get(teamPlayer2)?.name || 'Atleta 2'
    }`

    const { error } = await supabase.from('tournament_teams').insert({
      tournament_id: id,
      name: teamName.trim() || fallbackName,
      player_1_id: teamPlayer1,
      player_2_id: teamPlayer2,
    })

    setSaving(false)

    if (error) {
      alert('Erro ao cadastrar dupla: ' + error.message)
      return
    }

    setTeamName('')
    setTeamPlayer1('')
    setTeamPlayer2('')
    loadAll()
  }

  async function handleDeleteTeam(teamId) {
    const confirmDelete = window.confirm('Excluir esta dupla?')
    if (!confirmDelete) return

    const { error } = await supabase
      .from('tournament_teams')
      .delete()
      .eq('id', teamId)

    if (error) {
      alert('Erro ao excluir dupla: ' + error.message)
      return
    }

    loadAll()
  }

  async function handleCreateGroups() {
    if (!stage) {
      alert('Fase não carregada.')
      return
    }

    const sourceRows =
      tournament?.mode === 'individual'
        ? participants.map((participant) => ({
            id: participant.id,
            label: participant.name,
          }))
        : teams.map((team) => ({
            id: team.id,
            label: buildTeamName(team, participantMap),
          }))

    if (sourceRows.length < 2) {
      alert('Cadastre inscritos suficientes antes de gerar os grupos.')
      return
    }

    if (groupCount < 1) {
      alert('Informe quantos grupos deseja criar.')
      return
    }

    setSaving(true)

    const { error: deleteGroupsError } = await supabase
      .from('tournament_groups')
      .delete()
      .eq('tournament_id', id)
      .eq('stage_id', stage.id)

    if (deleteGroupsError) {
      setSaving(false)
      alert('Erro ao limpar grupos antigos: ' + deleteGroupsError.message)
      return
    }

    const groupsPayload = Array.from({ length: groupCount }).map((_, index) => ({
      tournament_id: id,
      stage_id: stage.id,
      name: `Grupo ${String.fromCharCode(65 + index)}`,
      group_order: index + 1,
    }))

    const { data: createdGroups, error: createGroupsError } = await supabase
      .from('tournament_groups')
      .insert(groupsPayload)
      .select()

    if (createGroupsError) {
      setSaving(false)
      alert('Erro ao criar grupos: ' + createGroupsError.message)
      return
    }

    const ordered = [...sourceRows]
    const distributed = ordered.map((row, index) => ({
      ...row,
      group_id: createdGroups[index % createdGroups.length].id,
    }))

    if (tournament?.mode === 'individual') {
      for (const row of distributed) {
        const { error } = await supabase
          .from('tournament_participants')
          .update({ group_id: row.group_id })
          .eq('id', row.id)

        if (error) {
          setSaving(false)
          alert('Erro ao distribuir atletas: ' + error.message)
          return
        }
      }
    } else {
      for (const row of distributed) {
        const { error } = await supabase
          .from('tournament_teams')
          .update({ group_id: row.group_id })
          .eq('id', row.id)

        if (error) {
          setSaving(false)
          alert('Erro ao distribuir duplas: ' + error.message)
          return
        }
      }
    }

    setSaving(false)
    loadAll()
  }

  async function handleGenerateGroupMatches() {
    if (!stage) {
      alert('Fase não carregada.')
      return
    }

    if (!groupRows.length) {
      alert('Crie os grupos antes de gerar partidas.')
      return
    }

    setSaving(true)

    const { error: deleteError } = await supabase
      .from('tournament_matches')
      .delete()
      .eq('tournament_id', id)
      .eq('stage_id', stage.id)
      .eq('phase', 'groups')

    if (deleteError) {
      setSaving(false)
      alert('Erro ao limpar partidas antigas: ' + deleteError.message)
      return
    }

    let order = 1

    for (const group of groupRows) {
      if (tournament?.mode === 'individual') {
        const players = participants
          .filter((item) => item.group_id === group.id)
          .map((item) => ({ id: item.id, name: item.name }))

        if (players.length < 4) continue

        const rounds = roundRobin(players)

        for (const round of rounds) {
          for (let i = 0; i < round.length; i += 2) {
            const matchA = round[i]
            const matchB = round[i + 1]
            if (!matchA || !matchB) continue

            const { error } = await supabase.from('tournament_matches').insert({
              tournament_id: id,
              stage_id: stage.id,
              group_id: group.id,
              phase: 'groups',
              round_number: matchA.round_number,
              match_order: order,
              status: 'pending',
              side_a_player_1_id: matchA.sideA.id,
              side_a_player_2_id: matchB.sideA.id,
              side_b_player_1_id: matchA.sideB.id,
              side_b_player_2_id: matchB.sideB.id,
            })

            if (error) {
              setSaving(false)
              alert('Erro ao gerar partidas: ' + error.message)
              return
            }

            order += 1
          }
        }
      } else {
        const groupTeams = teams
          .filter((item) => item.group_id === group.id)
          .map((item) => ({
            id: item.id,
            name: buildTeamName(item, participantMap),
          }))

        if (groupTeams.length < 2) continue

        const rounds = roundRobin(groupTeams)

        for (const round of rounds) {
          for (const pairing of round) {
            const { error } = await supabase.from('tournament_matches').insert({
              tournament_id: id,
              stage_id: stage.id,
              group_id: group.id,
              phase: 'groups',
              round_number: pairing.round_number,
              match_order: order,
              status: 'pending',
              side_a_team_id: pairing.sideA.id,
              side_b_team_id: pairing.sideB.id,
            })

            if (error) {
              setSaving(false)
              alert('Erro ao gerar partidas: ' + error.message)
              return
            }

            order += 1
          }
        }
      }
    }

    setSaving(false)
    loadAll()
  }

  async function handleSaveResult(e) {
    e.preventDefault()

    if (!selectedMatch) {
      alert('Selecione uma partida.')
      return
    }

    if (scoreA === '' || scoreB === '') {
      alert('Informe os dois placares.')
      return
    }

    const numericA = Number(scoreA)
    const numericB = Number(scoreB)

    if (Number.isNaN(numericA) || Number.isNaN(numericB)) {
      alert('Placares inválidos.')
      return
    }

    if (numericA === numericB) {
      alert('Não pode haver empate.')
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from('tournament_matches')
      .update({
        side_a_score: numericA,
        side_b_score: numericB,
        status: 'finished',
        winner_side: numericA > numericB ? 'A' : 'B',
      })
      .eq('id', selectedMatch.id)

    setSaving(false)

    if (error) {
      alert('Erro ao salvar resultado: ' + error.message)
      return
    }

    setScoreA('')
    setScoreB('')
    loadAll()
  }

  async function handleGenerateKnockout() {
    if (!stage) {
      alert('Fase não carregada.')
      return
    }

    const stageGroups = groups.filter((item) => item.stage_id === stage.id)
    if (!stageGroups.length) {
      alert('Crie grupos antes.')
      return
    }

    let qualifiedRows = []

    stageGroups.forEach((group) => {
      const rows = buildStandingRows({
        participants,
        teams,
        matches,
        stageId: stage.id,
        groupId: group.id,
        mode: tournament?.mode || 'fixed_pairs',
      })

      qualifiedRows.push(...rows.slice(0, 2))
    })

    if (qualifiedRows.length < 2) {
      alert('Ainda não há classificados suficientes.')
      return
    }

    const seeds = generateKnockoutSeeds(qualifiedRows)
    const pairs = buildKnockoutPairs(seeds)

    if (!pairs.length) {
      alert('Não foi possível montar a chave.')
      return
    }

    setSaving(true)

    let knockoutStage = null

    const { data: existingKnockout } = await supabase
      .from('tournament_stages')
      .select('*')
      .eq('tournament_id', id)
      .eq('stage_type', 'knockout')
      .maybeSingle()

    if (existingKnockout) {
      knockoutStage = existingKnockout
    } else {
      const { data: createdKnockout, error: createKnockoutError } = await supabase
        .from('tournament_stages')
        .insert({
          tournament_id: id,
          name: 'Mata-mata',
          stage_type: 'knockout',
          order_index: 2,
          is_active: false,
        })
        .select()
        .single()

      if (createKnockoutError) {
        setSaving(false)
        alert('Erro ao criar etapa mata-mata: ' + createKnockoutError.message)
        return
      }

      knockoutStage = createdKnockout
    }

    const { error: deleteMatchesError } = await supabase
      .from('tournament_matches')
      .delete()
      .eq('tournament_id', id)
      .eq('stage_id', knockoutStage.id)
      .eq('phase', 'knockout')

    if (deleteMatchesError) {
      setSaving(false)
      alert('Erro ao limpar mata-mata antigo: ' + deleteMatchesError.message)
      return
    }

    for (let index = 0; index < pairs.length; index += 1) {
      const pair = pairs[index]

      const payload =
        tournament?.mode === 'individual'
          ? {
              tournament_id: id,
              stage_id: knockoutStage.id,
              phase: 'knockout',
              round_number: 1,
              match_order: index + 1,
              status: 'pending',
              side_a_player_1_id: pair.sideA.id,
              side_b_player_1_id: pair.sideB.id,
            }
          : {
              tournament_id: id,
              stage_id: knockoutStage.id,
              phase: 'knockout',
              round_number: 1,
              match_order: index + 1,
              status: 'pending',
              side_a_team_id: pair.sideA.id,
              side_b_team_id: pair.sideB.id,
            }

      const { error } = await supabase.from('tournament_matches').insert(payload)

      if (error) {
        setSaving(false)
        alert('Erro ao gerar mata-mata: ' + error.message)
        return
      }
    }

    setSaving(false)
    loadAll()
  }

  function getMatchSides(match) {
    if (tournament?.mode === 'individual') {
      const sideA = [
        participantMap.get(match.side_a_player_1_id)?.name,
        participantMap.get(match.side_a_player_2_id)?.name,
      ]
        .filter(Boolean)
        .join(' / ')

      const sideB = [
        participantMap.get(match.side_b_player_1_id)?.name,
        participantMap.get(match.side_b_player_2_id)?.name,
      ]
        .filter(Boolean)
        .join(' / ')

      return {
        sideA: sideA || 'Lado A',
        sideB: sideB || 'Lado B',
      }
    }

    const sideA = buildTeamName(
      teams.find((item) => item.id === match.side_a_team_id),
      participantMap
    )
    const sideB = buildTeamName(
      teams.find((item) => item.id === match.side_b_team_id),
      participantMap
    )

    return {
      sideA,
      sideB,
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Torneio operacional</h1>
            <p className="subtitle">Carregando estrutura do torneio...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Torneio operacional</h1>
            <p className="subtitle">Torneio não encontrado.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="page"
      style={{
        background:
          'linear-gradient(180deg, #fff7ed 0%, #f8fafc 22%, #eff6ff 100%)',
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
        <TournamentHeader
          tournament={tournament}
          arena={arena}
          category={category}
          stage={stage}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <TournamentTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          counts={counts}
        />

        {activeTab === 'overview' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
            }}
          >
            <OverviewCard
              title="Arena"
              value={arena?.name || 'Sem arena'}
              subtitle="Estrutura principal"
              tone="linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)"
            />
            <OverviewCard
              title="Categoria"
              value={category?.name || 'Sem categoria'}
              subtitle={category?.short_name || 'Categoria ativa'}
              tone={categoryTone.bg}
            />
            <OverviewCard
              title="Data do evento"
              value={tournament?.event_date ? formatDate(tournament.event_date) : 'Sem data'}
              subtitle="Programação"
              tone="linear-gradient(135deg, #16a34a 0%, #15803d 100%)"
            />
            <OverviewCard
              title="Modo"
              value={tournament?.mode === 'individual' ? 'Individual' : 'Duplas fixas'}
              subtitle="Regra principal"
              tone="linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)"
            />

            <SectionCard title="Resumo rápido" span={2}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '14px',
                }}
              >
                <SmallMetric label="Atletas" value={participants.length} color="#2563eb" />
                <SmallMetric label="Duplas" value={teams.length} color="#db2777" />
                <SmallMetric label="Grupos" value={groups.length} color="#7c3aed" />
                <SmallMetric label="Partidas" value={matches.length} color="#ea580c" />
              </div>
            </SectionCard>

            <SectionCard title="Configurações do torneio" span={2}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <Pill active={settings.allow_individual_registration}>
                  Cadastro individual
                </Pill>
                <Pill active={settings.allow_team_registration}>
                  Cadastro por dupla
                </Pill>
                <Pill active={settings.group_mode_enabled}>
                  Fase de grupos
                </Pill>
                <Pill active={settings.knockout_mode_enabled}>
                  Mata-mata
                </Pill>
              </div>
            </SectionCard>
          </div>
        ) : null}

        {activeTab === 'participants' ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            <SectionCard title="Cadastrar atleta">
              <form
                onSubmit={handleAddParticipant}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <input
                  className="input"
                  type="text"
                  placeholder="Nome do atleta"
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                />
                <input
                  className="input"
                  type="text"
                  placeholder="Telefone (opcional)"
                  value={participantPhone}
                  onChange={(e) => setParticipantPhone(e.target.value)}
                />
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? 'Salvando...' : 'Cadastrar atleta'}
                </button>
              </form>
            </SectionCard>

            <SectionCard title="Cadastrar dupla">
              <form
                onSubmit={handleAddTeam}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <input
                  className="input"
                  type="text"
                  placeholder="Nome da dupla (opcional)"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                />

                <select
                  className="input"
                  value={teamPlayer1}
                  onChange={(e) => setTeamPlayer1(e.target.value)}
                >
                  <option value="">Selecionar atleta 1</option>
                  {participantOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>

                <select
                  className="input"
                  value={teamPlayer2}
                  onChange={(e) => setTeamPlayer2(e.target.value)}
                >
                  <option value="">Selecionar atleta 2</option>
                  {participantOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>

                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? 'Salvando...' : 'Cadastrar dupla'}
                </button>
              </form>
            </SectionCard>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px',
              }}
            >
              <SectionCard title={`Atletas (${participants.length})`}>
                <div style={{ display: 'grid', gap: '12px' }}>
                  {participants.length === 0 ? (
                    <EmptyText>Nenhum atleta cadastrado.</EmptyText>
                  ) : (
                    participants.map((participant) => (
                      <ListCard
                        key={participant.id}
                        title={participant.name}
                        subtitle={participant.phone || 'Sem telefone'}
                        badge={participant.group_id ? 'Com grupo' : 'Sem grupo'}
                        badgeColor={participant.group_id ? '#16a34a' : '#64748b'}
                        onDelete={() => handleDeleteParticipant(participant.id)}
                      />
                    ))
                  )}
                </div>
              </SectionCard>

              <SectionCard title={`Duplas (${teams.length})`}>
                <div style={{ display: 'grid', gap: '12px' }}>
                  {teams.length === 0 ? (
                    <EmptyText>Nenhuma dupla cadastrada.</EmptyText>
                  ) : (
                    teams.map((team) => (
                      <ListCard
                        key={team.id}
                        title={buildTeamName(team, participantMap)}
                        subtitle={team.group_id ? 'Distribuída em grupo' : 'Sem grupo'}
                        badge={team.group_id ? 'Com grupo' : 'Sem grupo'}
                        badgeColor={team.group_id ? '#db2777' : '#64748b'}
                        onDelete={() => handleDeleteTeam(team.id)}
                      />
                    ))
                  )}
                </div>
              </SectionCard>
            </div>
          </div>
        ) : null}

        {activeTab === 'groups' ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            <SectionCard title="Configuração dos grupos">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <input
                  className="input"
                  type="number"
                  min="1"
                  value={groupCount}
                  onChange={(e) => setGroupCount(Number(e.target.value))}
                />

                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={handleCreateGroups}
                  disabled={saving}
                >
                  {saving ? 'Gerando...' : 'Criar grupos'}
                </button>

                <button
                  className="btn"
                  type="button"
                  onClick={handleGenerateGroupMatches}
                  disabled={saving}
                  style={{
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    color: '#fff',
                  }}
                >
                  {saving ? 'Gerando...' : 'Gerar partidas dos grupos'}
                </button>
              </div>
            </SectionCard>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '16px',
              }}
            >
              {groupRows.length === 0 ? (
                <SectionCard title="Grupos">
                  <EmptyText>Nenhum grupo criado.</EmptyText>
                </SectionCard>
              ) : (
                groupRows.map((group) => {
                  const items =
                    tournament?.mode === 'individual'
                      ? participants.filter((participant) => participant.group_id === group.id)
                      : teams.filter((team) => team.group_id === group.id)

                  return (
                    <div
                      key={group.id}
                      style={{
                        background: '#fff',
                        borderRadius: '24px',
                        border: '1px solid #e5e7eb',
                        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          padding: '16px 18px',
                          background: categoryTone.bg,
                          color: '#fff',
                          fontWeight: 900,
                          fontSize: '18px',
                        }}
                      >
                        {group.name}
                      </div>

                      <div style={{ padding: '18px', display: 'grid', gap: '10px' }}>
                        {items.length === 0 ? (
                          <EmptyText>Nenhum inscrito neste grupo.</EmptyText>
                        ) : (
                          items.map((item, index) => (
                            <div
                              key={item.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '12px',
                                padding: '12px 14px',
                                borderRadius: '16px',
                                background: '#f8fafc',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '999px',
                                    background: '#fff',
                                    border: '1px solid #e2e8f0',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 900,
                                    color: '#0f172a',
                                  }}
                                >
                                  {index + 1}
                                </span>
                                <div>
                                  <div style={{ fontWeight: 800, color: '#0f172a' }}>
                                    {tournament?.mode === 'individual'
                                      ? item.name
                                      : buildTeamName(item, participantMap)}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: '12px',
                                      color: '#64748b',
                                      fontWeight: 700,
                                    }}
                                  >
                                    {tournament?.mode === 'individual' ? 'Atleta' : 'Dupla'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        ) : null}

        {activeTab === 'matches' ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            <SectionCard title="Lançar placar">
              <form
                onSubmit={handleSaveResult}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '12px',
                }}
              >
                <select
                  className="input"
                  value={selectedMatchId}
                  onChange={(e) => setSelectedMatchId(e.target.value)}
                >
                  <option value="">Selecionar partida</option>
                  {matches.map((match) => {
                    const sides = getMatchSides(match)
                    return (
                      <option key={match.id} value={match.id}>
                        #{match.match_order} - {sides.sideA} x {sides.sideB}
                      </option>
                    )
                  })}
                </select>

                <input
                  className="input"
                  type="number"
                  min="0"
                  max="7"
                  placeholder="Placar lado A"
                  value={scoreA}
                  onChange={(e) => setScoreA(e.target.value)}
                />

                <input
                  className="input"
                  type="number"
                  min="0"
                  max="7"
                  placeholder="Placar lado B"
                  value={scoreB}
                  onChange={(e) => setScoreB(e.target.value)}
                />

                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? 'Salvando...' : 'Salvar resultado'}
                </button>
              </form>
            </SectionCard>

            <SectionCard title="Filtro de partidas">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <select
                  className="input"
                  value={matchStageFilter}
                  onChange={(e) => setMatchStageFilter(e.target.value)}
                >
                  <option value="all">Todas as fases</option>
                  <option value={stage?.id || ''}>{stage?.name || 'Fase atual'}</option>
                </select>

                <select
                  className="input"
                  value={matchGroupFilter}
                  onChange={(e) => setMatchGroupFilter(e.target.value)}
                >
                  <option value="all">Todos os grupos</option>
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>
            </SectionCard>

            <div style={{ display: 'grid', gap: '14px' }}>
              {filteredMatches.length === 0 ? (
                <SectionCard title="Partidas">
                  <EmptyText>Nenhuma partida encontrada.</EmptyText>
                </SectionCard>
              ) : (
                filteredMatches.map((match) => {
                  const sides = getMatchSides(match)
                  const badge = getPublicStatusBadge(match.status)

                  return (
                    <div
                      key={match.id}
                      style={{
                        background: '#fff',
                        borderRadius: '24px',
                        border: '1px solid #e5e7eb',
                        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)',
                        padding: '18px',
                        display: 'grid',
                        gap: '14px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            style={{
                              width: '42px',
                              height: '42px',
                              borderRadius: '14px',
                              background: '#f97316',
                              color: '#fff',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 900,
                            }}
                          >
                            {match.match_order}
                          </span>

                          <div>
                            <div style={{ fontWeight: 900, color: '#0f172a' }}>
                              {match.phase === 'knockout' ? 'Mata-mata' : 'Fase de grupos'}
                            </div>
                            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 700 }}>
                              Rodada {match.round_number || 1} • {getMatchStatusLabel(match.status)}
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            background: badge.background,
                            color: badge.color,
                            borderRadius: '999px',
                            padding: '8px 12px',
                            fontWeight: 800,
                            fontSize: '13px',
                          }}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr auto 1fr',
                          gap: '12px',
                          alignItems: 'center',
                        }}
                      >
                        <TeamBlock name={sides.sideA} score={match.side_a_score} align="left" />
                        <div
                          style={{
                            fontSize: '13px',
                            color: '#64748b',
                            fontWeight: 900,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                          }}
                        >
                          VS
                        </div>
                        <TeamBlock name={sides.sideB} score={match.side_b_score} align="right" />
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        ) : null}

        {activeTab === 'standings' ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            <SectionCard title="Classificação por grupo">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                  marginBottom: '12px',
                }}
              >
                <select
                  className="input"
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                >
                  <option value="">Selecionar grupo</option>
                  {groupRows.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>

              {standings.length === 0 ? (
                <EmptyText>Nenhuma classificação disponível.</EmptyText>
              ) : (
                <div
                  style={{
                    overflowX: 'auto',
                    borderRadius: '18px',
                    border: '1px solid #e5e7eb',
                  }}
                >
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      background: '#fff',
                    }}
                  >
                    <thead>
                      <tr style={{ background: '#0f172a', color: '#fff' }}>
                        <th style={thStyle}>#</th>
                        <th style={thStyle}>Nome</th>
                        <th style={thStyle}>J</th>
                        <th style={thStyle}>V</th>
                        <th style={thStyle}>D</th>
                        <th style={thStyle}>GP</th>
                        <th style={thStyle}>GC</th>
                        <th style={thStyle}>Saldo</th>
                        <th style={thStyle}>% Vit.</th>
                        <th style={thStyle}>Game Avg.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standings.map((row, index) => (
                        <tr
                          key={row.id}
                          style={{
                            background: index % 2 === 0 ? '#ffffff' : '#f8fafc',
                          }}
                        >
                          <td style={tdStyle}>{index + 1}</td>
                          <td style={{ ...tdStyle, textAlign: 'left', fontWeight: 800 }}>
                            {row.name}
                          </td>
                          <td style={tdStyle}>{row.matches_played}</td>
                          <td style={tdStyle}>{row.wins}</td>
                          <td style={tdStyle}>{row.losses}</td>
                          <td style={tdStyle}>{row.games_won}</td>
                          <td style={tdStyle}>{row.games_lost}</td>
                          <td style={tdStyle}>{row.saldo}</td>
                          <td style={tdStyle}>{(row.win_pct * 100).toFixed(1)}%</td>
                          <td style={tdStyle}>{(row.game_pct * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>
          </div>
        ) : null}

        {activeTab === 'knockout' ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            <SectionCard title="Gerar chave de mata-mata">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '12px',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    padding: '16px',
                    background: '#fff7ed',
                    border: '1px solid #fdba74',
                    borderRadius: '18px',
                    color: '#9a3412',
                    fontWeight: 700,
                  }}
                >
                  Serão classificados os 2 melhores de cada grupo.
                </div>

                <button
                  className="btn"
                  type="button"
                  onClick={handleGenerateKnockout}
                  disabled={saving}
                  style={{
                    background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                    color: '#fff',
                  }}
                >
                  {saving ? 'Gerando...' : 'Gerar mata-mata'}
                </button>
              </div>
            </SectionCard>

            <div style={{ display: 'grid', gap: '14px' }}>
              {matches.filter((item) => item.phase === 'knockout').length === 0 ? (
                <SectionCard title="Chave">
                  <EmptyText>Nenhuma partida de mata-mata criada.</EmptyText>
                </SectionCard>
              ) : (
                matches
                  .filter((item) => item.phase === 'knockout')
                  .map((match) => {
                    const sides = getMatchSides(match)
                    const badge = getPublicStatusBadge(match.status)

                    return (
                      <div
                        key={match.id}
                        style={{
                          background:
                            'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)',
                          borderRadius: '24px',
                          border: '1px solid #fbcfe8',
                          boxShadow: '0 10px 24px rgba(219, 39, 119, 0.10)',
                          padding: '18px',
                          display: 'grid',
                          gap: '14px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ fontWeight: 900, color: '#831843' }}>
                            Jogo {match.match_order} • Rodada {match.round_number || 1}
                          </div>

                          <span
                            style={{
                              background: badge.background,
                              color: badge.color,
                              borderRadius: '999px',
                              padding: '8px 12px',
                              fontWeight: 800,
                              fontSize: '13px',
                            }}
                          >
                            {badge.label}
                          </span>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr auto 1fr',
                            gap: '12px',
                            alignItems: 'center',
                          }}
                        >
                          <TeamBlock name={sides.sideA} score={match.side_a_score} align="left" />
                          <div
                            style={{
                              fontSize: '13px',
                              color: '#831843',
                              fontWeight: 900,
                              textTransform: 'uppercase',
                              letterSpacing: '0.08em',
                            }}
                          >
                            VS
                          </div>
                          <TeamBlock name={sides.sideB} score={match.side_b_score} align="right" />
                        </div>
                      </div>
                    )
                  })
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function OverviewCard({ title, value, subtitle, tone }) {
  return (
    <div
      style={{
        background: tone,
        borderRadius: '24px',
        color: '#fff',
        padding: '22px',
        boxShadow: '0 14px 32px rgba(15, 23, 42, 0.14)',
        display: 'grid',
        gap: '8px',
      }}
    >
      <span
        style={{
          fontSize: '12px',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontWeight: 800,
          color: 'rgba(255,255,255,0.8)',
        }}
      >
        {title}
      </span>
      <strong
        style={{
          fontSize: '24px',
          lineHeight: 1.1,
        }}
      >
        {value}
      </strong>
      <span
        style={{
          fontSize: '13px',
          color: 'rgba(255,255,255,0.8)',
          fontWeight: 700,
        }}
      >
        {subtitle}
      </span>
    </div>
  )
}

function SectionCard({ title, children, span = 1 }) {
  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: '26px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
        padding: '22px',
        display: 'grid',
        gap: '16px',
        gridColumn: span > 1 ? `span ${span}` : 'auto',
      }}
    >
      <div
        style={{
          fontSize: '18px',
          fontWeight: 900,
          color: '#0f172a',
        }}
      >
        {title}
      </div>
      {children}
    </div>
  )
}

function SmallMetric({ label, value, color }) {
  return (
    <div
      style={{
        padding: '16px',
        background: '#f8fafc',
        borderRadius: '18px',
        border: '1px solid #e2e8f0',
        display: 'grid',
        gap: '6px',
      }}
    >
      <span
        style={{
          fontSize: '12px',
          color: '#64748b',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '28px',
          fontWeight: 900,
          color,
          lineHeight: 1,
        }}
      >
        {value}
      </span>
    </div>
  )
}

function Pill({ children, active }) {
  return (
    <div
      style={{
        padding: '14px 16px',
        borderRadius: '16px',
        background: active ? '#ecfdf5' : '#f8fafc',
        border: `1px solid ${active ? '#86efac' : '#e2e8f0'}`,
        color: active ? '#166534' : '#475569',
        fontWeight: 800,
      }}
    >
      {children}
    </div>
  )
}

function ListCard({ title, subtitle, badge, badgeColor, onDelete }) {
  return (
    <div
      style={{
        padding: '14px',
        borderRadius: '18px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        display: 'grid',
        gap: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ fontWeight: 900, color: '#0f172a' }}>{title}</div>
          <div
            style={{
              fontSize: '13px',
              color: '#64748b',
              fontWeight: 700,
              marginTop: '4px',
            }}
          >
            {subtitle}
          </div>
        </div>

        <span
          style={{
            padding: '8px 10px',
            borderRadius: '999px',
            background: '#fff',
            border: '1px solid #e2e8f0',
            color: badgeColor,
            fontSize: '12px',
            fontWeight: 900,
            whiteSpace: 'nowrap',
          }}
        >
          {badge}
        </span>
      </div>

      <button
        type="button"
        className="btn"
        onClick={onDelete}
        style={{
          background: '#b91c1c',
          color: '#fff',
        }}
      >
        Excluir
      </button>
    </div>
  )
}

function TeamBlock({ name, score, align = 'left' }) {
  return (
    <div
      style={{
        padding: '14px 16px',
        borderRadius: '18px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        display: 'grid',
        gap: '8px',
        textAlign: align,
      }}
    >
      <div
        style={{
          fontWeight: 900,
          color: '#0f172a',
          fontSize: '16px',
        }}
      >
        {name}
      </div>

      <div
        style={{
          fontWeight: 900,
          color: '#f97316',
          fontSize: '30px',
          lineHeight: 1,
        }}
      >
        {score ?? '-'}
      </div>
    </div>
  )
}

function EmptyText({ children }) {
  return (
    <div
      style={{
        padding: '18px',
        borderRadius: '18px',
        background: '#f8fafc',
        border: '1px dashed #cbd5e1',
        color: '#64748b',
        fontWeight: 700,
      }}
    >
      {children}
    </div>
  )
}

const thStyle = {
  padding: '12px',
  fontSize: '13px',
  textAlign: 'center',
  whiteSpace: 'nowrap',
}

const tdStyle = {
  padding: '12px',
  fontSize: '14px',
  textAlign: 'center',
  color: '#0f172a',
  fontWeight: 700,
  borderTop: '1px solid #e5e7eb',
}