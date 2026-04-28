export default function DashboardPage() {
  return (
    <div className="page">
      <div className="container">
        <div className="card">
          <h1 className="title">Painel Interno</h1>
          <p className="subtitle">
            Aqui depois entrarão arenas, categorias, torneios e controles administrativos.
          </p>

          <div style={{ marginTop: '24px', display: 'grid', gap: '16px' }}>
            <div className="card" style={{ boxShadow: 'none', border: '1px solid #e5e7eb' }}>
              <strong>Arenas</strong>
              <p style={{ marginBottom: 0 }}>Aqui vamos listar e gerenciar as arenas.</p>
            </div>

            <div className="card" style={{ boxShadow: 'none', border: '1px solid #e5e7eb' }}>
              <strong>Categorias</strong>
              <p style={{ marginBottom: 0 }}>Aqui entrarão as categorias da arena escolhida.</p>
            </div>

            <div className="card" style={{ boxShadow: 'none', border: '1px solid #e5e7eb' }}>
              <strong>Torneios</strong>
              <p style={{ marginBottom: 0 }}>Aqui entra a lista de torneios e o acesso ao torneio.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}