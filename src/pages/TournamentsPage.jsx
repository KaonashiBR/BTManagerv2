import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { formatDate, getCategoryColor, getTournamentModeLabel } from '../lib/tournament-utils'

export default function TournamentsPage() {
  const { categoryId } = useParams()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [category, setCategory] = useState(null)
  const [arena, setArena] = useState(null)
  const [tournaments, setTournaments] = useState([])

  const [form, setForm] = useState({
    name: '',
    event_date: '',
    mode: 'fixed_pairs',
  })

  async function loadData() {
    setLoading(true)

    const { data: categoryData, error: categoryError } = await supabase
      .from('categories')
      .select(
        `
        *,
        arenas (*)
      `
      )
      .eq('id', categoryId)
      .maybeSingle()

    if (categoryError) {
      alert('Erro ao carregar categoria: ' + categoryError.message)
      setLoading(false)
      return
    }

    setCategory(categoryData || null)
    setArena(categoryData?.arenas || null)

    const { data: tournamentsData, error: tournamentsError } = await supabase
      .from('tournaments')
      .select('*')
      .eq('category_id', categoryId)
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (tournamentsError) {
      alert('Erro ao carregar torneios: ' + tournamentsError.message)
      setLoading(false)
      return
    }

    setTournaments(tournamentsData || [])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [categoryId])

  const tone = useMemo(() => getCategoryColor(category?.name), [category])

  async function handleSubmit(e) {
    e.preventDefault()

    if (!form.name.trim()) {
      alert('Digite o nome do torneio.')
      return
    }

    setSaving(true)

    const { error } = await supabase.from('tournaments').insert({
      category_id: categoryId,
      arena_id: category?.arena_id || null,
      name: form.name.trim(),
      event_date: form.event_date || null,
      mode: form.mode,
      settings: {
        allow_individual_registration: true,
        allow_team_registration: true,
        group_mode_enabled: true,
        knockout_mode_enabled: true,
        scoring_type: 'games',
        group_best_of: 1,
        knockout_best_of: 1,
        group_target_games: 6,
        knockout_target_games: 6,
      },
    })

    setSaving(false)

    if (error) {
      alert('Erro ao criar torneio: ' + error.message)
      return
    }

    setForm({
      name: '',
      event_date: '',
      mode: 'fixed_pairs',
    })

    loadData()
  }

  async function handleDelete(id) {
    const ok = window.confirm('Excluir este torneio?')
    if (!ok) return

    const { error } = await supabase.from('tournaments').delete().eq('id', id)

    if (error) {
      alert('Erro ao excluir torneio: ' + error.message)
      return
    }

    loadData()
  }

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Torneios</h1>
            <p className="subtitle">Carregando torneios...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="page"
      style={{
        background: 'linear-gradient(180deg, #fff7ed 0%, #f8fafc 20%, #eff6ff 100%)',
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
        <div
          style={{
            background: tone.bg,
            color: '#fff',
            borderRadius: '28px',
            padding: '28px',
            boxShadow: '0 18px 40px rgba(15, 23, 42, 0.16)',
            display: 'grid',
            gap: '14px',
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <Badge>{arena?.name || 'Arena'}</Badge>
            <Badge>{category?.name || 'Categoria'}</Badge>
            {category?.short_name ? <Badge>{category.short_name}</Badge> : null}
          </div>

          <div style={{ display: 'grid', gap: '8px' }}>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(28px, 4vw, 42px)',
                lineHeight: 1.05,
                fontWeight: 900,
              }}
            >
              Torneios da categoria
            </h1>

            <p
              style={{
                margin: 0,
                maxWidth: '720px',
                color: 'rgba(255,255,255,0.88)',
                fontSize: '15px',
                lineHeight: 1.6,
              }}
            >
              Cadastre torneios, abra o gerenciamento completo e organize inscritos,
              grupos, jogos, classificação e mata-mata.
            </p>
          </div>
        </div>

        <div
          style={{
            background: '#fff',
            borderRadius: '26px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
            padding: '22px',
            display: 'grid',
            gap: '16px',
          }}
        >
          <div
            style={{
              fontSize: '18px',
              fontWeight: 900,
              color: '#0f172a',
            }}
          >
            Novo torneio
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
            }}
          >
            <input
              className="input"
              type="text"
              placeholder="Nome do torneio"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            />

            <input
              className="input"
              type="date"
              value={form.event_date}
              onChange={(e) => setForm((prev) => ({ ...prev, event_date: e.target.value }))}
            />

            <select
              className="input"
              value={form.mode}
              onChange={(e) => setForm((prev) => ({ ...prev, mode: e.target.value }))}
            >
              <option value="fixed_pairs">Duplas fixas</option>
              <option value="individual">Individual</option>
            </select>

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Criar torneio'}
            </button>
          </form>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '18px',
          }}
        >
          {tournaments.length === 0 ? (
            <div
              style={{
                background: '#fff',
                borderRadius: '26px',
                border: '1px dashed #cbd5e1',
                padding: '22px',
                color: '#64748b',
                fontWeight: 700,
              }}
            >
              Nenhum torneio cadastrado ainda.
            </div>
          ) : (
            tournaments.map((tournament) => (
              <div
                key={tournament.id}
                style={{
                  background: '#fff',
                  borderRadius: '26px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
                  overflow: 'hidden',
                  display: 'grid',
                }}
              >
                <div
                  style={{
                    background: tone.bg,
                    color: '#fff',
                    padding: '18px 20px',
                    display: 'grid',
                    gap: '8px',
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
                        padding: '8px 12px',
                        borderRadius: '999px',
                        background: 'rgba(255,255,255,0.16)',
                        fontWeight: 900,
                        fontSize: '12px',
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {getTournamentModeLabel(tournament.mode)}
                    </span>

                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 800,
                        color: 'rgba(255,255,255,0.88)',
                      }}
                    >
                      {formatDate(tournament.event_date)}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: '22px',
                      fontWeight: 900,
                      lineHeight: 1.15,
                    }}
                  >
                    {tournament.name}
                  </div>
                </div>

                <div
                  style={{
                    padding: '20px',
                    display: 'grid',
                    gap: '14px',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '10px',
                    }}
                  >
                    <MiniStat label="Categoria" value={category?.short_name || 'Sem sigla'} />
                    <MiniStat label="Data" value={formatDate(tournament.event_date)} />
                  </div>

                  <Link
                    to={`/tournaments/${tournament.id}/manage`}
                    style={{
                      textDecoration: 'none',
                    }}
                  >
                    <button
                      className="btn"
                      type="button"
                      style={{
                        width: '100%',
                        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                        color: '#fff',
                      }}
                    >
                      Abrir gerenciamento
                    </button>
                  </Link>

                  <button
                    className="btn"
                    type="button"
                    onClick={() => handleDelete(tournament.id)}
                    style={{
                      background: '#b91c1c',
                      color: '#fff',
                    }}
                  >
                    Excluir torneio
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function Badge({ children }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8px 12px',
        borderRadius: '999px',
        background: 'rgba(255,255,255,0.16)',
        color: '#fff',
        fontSize: '13px',
        fontWeight: 800,
      }}
    >
      {children}
    </span>
  )
}

function MiniStat({ label, value }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '14px',
        display: 'grid',
        gap: '4px',
      }}
    >
      <span
        style={{
          fontSize: '12px',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#64748b',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '15px',
          fontWeight: 900,
          color: '#0f172a',
        }}
      >
        {value}
      </span>
    </div>
  )
}