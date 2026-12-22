'use client'

export function NoPicksMessage() {
  return (
    <div className="border border-zinc-800 rounded-lg p-8 bg-zinc-900/30 text-center">
      <div className="text-4xl mb-4">⚠️</div>
      <h3 className="text-lg font-semibold text-zinc-200 mb-2">
        Motor activo, pero sin oportunidades reales hoy
      </h3>
      <p className="text-sm text-zinc-500 max-w-md mx-auto">
        Esto NO es un error. Es una feature.
        <br />
        Solo mostramos picks cuando hay edge real.
        <br />
        Vuelve mañana o activa las alertas.
      </p>
    </div>
  )
}
