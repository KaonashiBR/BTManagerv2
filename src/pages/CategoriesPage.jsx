import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { getCategoryColor } from '../lib/tournament-utils'

export default function CategoriesPage() {
  const { arenaId } = useParams()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [arena, setArena] = useState(null)
  const [categories, setCategories] = useState([])

  const [form, setForm] = useState({
    name: '',
    short_name: '',
    category_type: 'masculino',
  })

  async function loadData() {
    setLoading(true)

    const { data: arenaData, error: arenaError } = await supabase
      .from('arenas')
      .select('*')
      .eq('id', arenaId)
      .maybeSingle()

    if (arenaError) {
      alert('Erro ao carregar arena: ' + arenaError.message)
      setLoading(false)
      return
    }

    setArena(arenaData || null)

    const { data: categoriesData, error: categoriesError } = await supabase
      .from('categories')
      .select('*')
      .eq('arena_id', arenaId)
      .order('name', { ascending: true })

    if (categoriesError) {
      alert('Erro ao carregar categorias: ' + categoriesError.message)
      setLoading(false)
      return
    }

    setCategories(categoriesData || [])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [arenaId])

  const pageTone = useMemo(() => {
    if (!categories.length) {
      return {
        bg: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
      }
    }

    return getCategoryColor(categories[0]?.name)
  }, [categories])

  async function handleSubmit(e) {
    e.preventDefault()

    if (!form.name.trim()) {
      alert('Digite o nome da categoria.')
      return
    }

    setSaving(true)

    const { error } = await supabase.from('categories').insert({
      arena_id: arenaId,
      name: form.name.trim(),
      short_name: form.short_name.trim(),
      category_type: form.category_type,
    })

    setSaving(false)

    if (error) {
      alert('Erro ao criar categoria: ' + error.message)
      return
    }

    setForm({
      name: '',
      short_name: '',
      category_type: 'masculino',
    })

    loadData()
  }

  async function handleDelete(id) {
    const ok = window.confirm('Excluir esta categoria?')
    if (!ok) return

    const { error } = await supabase.from('categories').delete().eq('id', id)

    if (error) {
      alert('Erro ao excluir categoria: ' + error.message)
      return
    }

    loadData()
  }

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="card">
            <h1 className="title">Categorias</h1>
            <p className="subtitle">Carregando categorias...</p>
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
            background: pageTone.bg,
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
            <Badge>{categories.length} categorias</Badge>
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
              Categorias da arena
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
              Crie categorias masculinas, femininas ou mistas e siga para os torneios
              de cada uma delas.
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
            Nova categoria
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
              placeholder="Nome da categoria"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            />

            <input
              className="input"
              type="text"
              placeholder="Sigla"
              value={form.short_name}
              onChange={(e) => setForm((prev) => ({ ...prev, short_name: e.target.value }))}
            />

            <select
              className="input"
              value={form.category_type}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, category_type: e.target.value }))
              }
            >
              <option value="masculino">Masculino</option>
              <option value="feminino">Feminino</option>
              <option value="mista">Mista</option>
            </select>

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Criar categoria'}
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
          {categories.length === 0 ? (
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
              Nenhuma categoria cadastrada ainda.
            </div>
          ) : (
            categories.map((category) => {
              const tone = getCategoryColor(category.name)

              return (
                <div
                  key={category.id}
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
                        {category.category_type || 'Categoria'}
                      </span>

                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: 800,
                          color: 'rgba(255,255,255,0.88)',
                        }}
                      >
                        {category.short_name || 'Sem sigla'}
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: '22px',
                        fontWeight: 900,
                        lineHeight: 1.15,
                      }}
                    >
                      {category.name}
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
                        background: tone.soft,
                        color: tone.text,
                        border: `1px solid ${tone.border}`,
                        borderRadius: '16px',
                        padding: '14px',
                        fontWeight: 800,
                        fontSize: '14px',
                      }}
                    >
                      Acesse os torneios desta categoria e abra o gerenciamento
                      completo.
                    </div>

                    <Link
                      to={`/categories/${category.id}/tournaments`}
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
                        Abrir torneios
                      </button>
                    </Link>

                    <button
                      className="btn"
                      type="button"
                      onClick={() => handleDelete(category.id)}
                      style={{
                        background: '#b91c1c',
                        color: '#fff',
                      }}
                    >
                      Excluir categoria
                    </button>
                  </div>
                </div>
              )
            })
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