import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function PublicPage() {
  const [loading, setLoading] = useState(true)
  const [arenas, setArenas] = useState([])

  async function loadPublicData() {
    setLoading(true)

    const { data: arenasData, error: arenasError } = await supabase
      .from('arenas')
      .select('*')
      .order('created_at', { ascending: false })

    if (arenasError) {
      alert('Erro ao carregar arenas públicas: ' + arenasError.message)
      setLoading(false)
      return
    }

    const { data: tournamentsData, error: tournamentsError } = await supabase
      .from('tournaments')
      .select('*')
      .order('event_date', { ascending: true })

    if (tournamentsError) {
      alert('Erro ao carregar torneios públicos: ' + tournamentsError.message)
      setLoading(false)
      return
    }

    const tournamentIds = (tournamentsData || []).map((item) => item.id)

    let linksData = []

    if (tournamentIds.length > 0) {
      const { data: linksResult, error: linksError } = await supabase
        .from('tournament_categories')
        .select(`
          id,
          tournament_id,
          category_id,
          categories (
            id,
            name,
            short_name
          )
        `)
        .in('tournament_id', tournamentIds)

      if (linksError) {
        alert('Erro ao carregar categorias públicas: ' + linksError.message)
        setLoading(false)
        return
      }

      linksData = linksResult || []
    }

    const arenasWithTournaments = (arenasData || []).map((arena) => {
      const relatedTournaments = (tournamentsData || [])
        .filter((tournament) => tournament.arena_id === arena.id)
        .map((tournament) => {
          const relatedCategories = linksData
            .filter((link) => link.tournament_id === tournament.id)
            .map((link) => link.categories)
            .filter(Boolean)

          return {
            ...tournament,
            linkedCategories: relatedCategories,
          }
        })

      return {
        ...arena,
        tournaments: relatedTournaments,
      }
    })

    setArenas(arenasWithTournaments)
    setLoading(false)
  }

  useEffect(() => {
    loadPublicData()

    const channel = supabase
      .channel('public-live-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'arenas' },
        () => {
          loadPublicData()
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tournaments' },
        () => {
          loadPublicData()
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => {
          loadPublicData()
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tournament_categories' },
        () => {
          loadPublicData()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Ao Vivo / Público</h1>
            <p className="subtitle">Carregando torneios públicos...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="container" style={{ display: 'grid', gap: '20px' }}>
        <div className="card">
          <h1 className="title">Ao Vivo / Público</h1>
          <p className="subtitle">
            Lista pública de arenas e torneios com atualização automática.
          </p>
        </div>

        {arenas.length === 0 ? (
          <div className="card">
            <p className="subtitle">Nenhuma arena publicada ainda.</p>
          </div>
        ) : (
          arenas.map((arena) => (
            <div key={arena.id} className="card" style={{ display: 'grid', gap: '16px' }}>
              {arena.cover_image ? (
                <img
                  src={arena.cover_image}
                  alt={arena.name}
                  style={{
                    width: '100%',
                    maxHeight: '260px',
                    objectFit: 'cover',
                    borderRadius: '16px',
                    border: '1px solid #e5e7eb',
                  }}
                />
              ) : null}

              <div>
                <h2 className="title" style={{ fontSize: '24px', marginBottom: '8px' }}>
                  {arena.name}
                </h2>
                <p className="subtitle" style={{ margin: 0 }}>
                  Torneios desta arena
                </p>
              </div>

              {!arena.tournaments?.length ? (
                <p className="subtitle">Nenhum torneio cadastrado nesta arena.</p>
              ) : (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {arena.tournaments.map((tournament) => (
                    <div
                      key={tournament.id}
                      style={{
                        border: '1px solid #e5e7eb',
                        borderRadius: '16px',
                        padding: '16px',
                        background: '#fff',
                        display: 'grid',
                        gap: '12px',
                      }}
                    >
                      {tournament.cover_image ? (
                        <img
                          src={tournament.cover_image}
                          alt={tournament.name}
                          style={{
                            width: '100%',
                            maxHeight: '220px',
                            objectFit: 'cover',
                            borderRadius: '12px',
                          }}
                        />
                      ) : null}

                      <div>
                        <strong>Nome:</strong>
                        <div>{tournament.name}</div>
                      </div>

                      <div>
                        <strong>Data:</strong>
                        <div>{tournament.event_date || 'Sem data'}</div>
                      </div>

                      <div>
                        <strong>Categorias:</strong>
                        {tournament.linkedCategories?.length ? (
                          <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {tournament.linkedCategories.map((category) => (
                              <span
                                key={category.id}
                                style={{
                                  background: '#fff3e8',
                                  color: '#c2410c',
                                  padding: '6px 10px',
                                  borderRadius: '999px',
                                  fontSize: '14px',
                                  fontWeight: 700,
                                }}
                              >
                                {category.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div>Sem categorias vinculadas</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}