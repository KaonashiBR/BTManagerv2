import { useMemo, useState } from 'react'

export default function TournamentParticipants({
  participants = [],
  arena,
  category,
  tournament,
  onAddParticipant,
  onEditParticipant,
  onRemoveParticipant,
  onToggleStatus,
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const filteredParticipants = useMemo(() => {
    const term = query.trim().toLowerCase()

    return participants.filter((participant) => {
      const name = String(participant?.name || '').toLowerCase()
      const phone = String(participant?.phone || '').toLowerCase()
      const status = String(participant?.status || 'active').toLowerCase()

      const matchesQuery =
        !term || name.includes(term) || phone.includes(term)

      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && status === 'active') ||
        (filter === 'inactive' && status !== 'active')

      return matchesQuery && matchesFilter
    })
  }, [participants, query, filter])

  const activeCount = participants.filter((item) => item?.status === 'active').length
  const inactiveCount = participants.length - activeCount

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
        <Header
          title="Inscritos"
          subtitle="Gerencie atletas, duplas e status de participação."
          actionLabel="Adicionar inscrito"
          onAction={onAddParticipant}
        />

        <SummaryRow
          total={participants.length}
          active={activeCount}
          inactive={inactiveCount}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 180px',
            gap: '12px',
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome ou telefone"
            style={inputStyle}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            style={inputStyle}
          >
            <option value="all">Todos</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </select>
        </div>

        {filteredParticipants.length === 0 ? (
          <EmptyState
            title="Nenhum inscrito encontrado"
            subtitle={
              participants.length
                ? 'Ajuste a busca ou o filtro para encontrar um participante.'
                : `Comece adicionando inscritos para ${category?.name || 'esta categoria'} em ${arena?.name || 'sua arena'}.`
            }
            actionLabel="Adicionar inscrito"
            onAction={onAddParticipant}
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gap: '12px',
            }}
          >
            {filteredParticipants.map((participant, index) => (
              <ParticipantCard
                key={participant?.id || `${participant?.name || 'participant'}-${index}`}
                participant={participant}
                onEdit={() => onEditParticipant?.(participant)}
                onRemove={() => onRemoveParticipant?.(participant)}
                onToggleStatus={() => onToggleStatus?.(participant)}
              />
            ))}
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
          gap: '14px',
        }}
      >
        <Header
          title="Contexto do torneio"
          subtitle="Dados de referência da edição atual."
        />

        <ContextGrid
          items={[
            { label: 'Arena', value: arena?.name || 'Não informada' },
            { label: 'Categoria', value: category?.name || 'Não informada' },
            { label: 'Torneio', value: tournament?.name || 'Não informado' },
            {
              label: 'Participantes',
              value: `${participants.length} cadastrado(s)`,
            },
          ]}
        />
      </section>
    </div>
  )
}

function Header({ title, subtitle, actionLabel, onAction }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '16px',
      }}
    >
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

      {actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          style={primaryButtonStyle}
        >
          + {actionLabel}
        </button>
      ) : null}
    </div>
  )
}

function SummaryRow({ total, active, inactive }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '12px',
      }}
    >
      <Metric label="Total" value={total} tone="#1d4ed8" background="#dbeafe" />
      <Metric label="Ativos" value={active} tone="#166534" background="#dcfce7" />
      <Metric label="Inativos" value={inactive} tone="#92400e" background="#fef3c7" />
    </div>
  )
}

function Metric({ label, value, tone, background }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '18px',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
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
            fontSize: '22px',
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
          minWidth: '48px',
          height: '48px',
          borderRadius: '16px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background,
          color: tone,
          fontSize: '13px',
          fontWeight: 900,
        }}
      >
        ●
      </span>
    </div>
  )
}

function ParticipantCard({ participant, onEdit, onRemove, onToggleStatus }) {
  const isActive = participant?.status === 'active'

  return (
    <article
      style={{
        border: '1px solid #e2e8f0',
        background: '#ffffff',
        borderRadius: '18px',
        padding: '16px',
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: '16px',
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'grid', gap: '8px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: 900,
              color: '#0f172a',
              lineHeight: 1.2,
            }}
          >
            {participant?.name || 'Sem nome'}
          </h3>

          <StatusPill active={isActive} />
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            color: '#475569',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <span>📞 {participant?.phone || 'Sem telefone'}</span>
          <span>🏷️ {participant?.team || participant?.partner || 'Sem dupla'}</span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          justifyContent: 'flex-end',
        }}
      >
        <MiniButton label="Editar" onClick={onEdit} />
        <MiniButton
          label={isActive ? 'Inativar' : 'Ativar'}
          onClick={onToggleStatus}
          tone={isActive ? '#b45309' : '#166534'}
          background={isActive ? '#fef3c7' : '#dcfce7'}
        />
        <MiniButton label="Remover" onClick={onRemove} tone="#991b1b" background="#fee2e2" />
      </div>
    </article>
  )
}

function StatusPill({ active }) {
  return (
    <span
      style={{
        padding: '6px 10px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: 900,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        background: active ? '#dcfce7' : '#fee2e2',
        color: active ? '#166534' : '#991b1b',
      }}
    >
      {active ? 'Ativo' : 'Inativo'}
    </span>
  )
}

function MiniButton({ label, onClick, tone = '#334155', background = '#f1f5f9' }) {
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
        minWidth: '84px',
      }}
    >
      {label}
    </button>
  )
}

function ContextGrid({ items }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '12px',
      }}
    >
      {items.map((item) => (
        <div
          key={item.label}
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
            {item.label}
          </span>
          <span
            style={{
              fontSize: '15px',
              fontWeight: 800,
              color: '#0f172a',
              lineHeight: 1.35,
            }}
          >
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}

function EmptyState({ title, subtitle, actionLabel, onAction }) {
  return (
    <div
      style={{
        border: '1px dashed #cbd5e1',
        borderRadius: '22px',
        padding: '28px',
        background: '#f8fafc',
        textAlign: 'center',
        display: 'grid',
        gap: '12px',
        justifyItems: 'center',
      }}
    >
      <div
        style={{
          width: '60px',
          height: '60px',
          borderRadius: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          fontSize: '28px',
        }}
      >
        👤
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
          maxWidth: '46ch',
          fontSize: '14px',
          lineHeight: 1.55,
          color: '#64748b',
          fontWeight: 600,
        }}
      >
        {subtitle}
      </p>

      {actionLabel ? (
        <button type="button" onClick={onAction} style={primaryButtonStyle}>
          + {actionLabel}
        </button>
      ) : null}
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