export default function HomePage() {
  return (
    <div className="page">
      <div className="container">
        <div className="card">
          <h1 className="title">BT Manager V2</h1>
          <p className="subtitle">
            Esta é a nova versão do app, separada da V1.
          </p>

          <div style={{ marginTop: '24px' }}>
            <p>
              Aqui nós vamos reconstruir, com organização melhor:
            </p>

            <ul>
              <li>Arenas.</li>
              <li>Categorias.</li>
              <li>Torneios.</li>
              <li>Login e permissões.</li>
              <li>Depois: grupos, ranking e mata-mata.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}