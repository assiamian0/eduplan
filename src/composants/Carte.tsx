import type { ReactNode } from 'react'

export function Carte({ titre, children, className = '' }: { titre?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-trait bg-feuille p-6 ${className}`}>
      {titre && <h2 className="mb-4 text-sm font-normal uppercase tracking-widest text-crayon" style={{ fontFamily: 'var(--font-texte)' }}>{titre}</h2>}
      {children}
    </section>
  )
}

export function TitrePage({ surtitre, children }: { surtitre: string; children: ReactNode }) {
  return (
    <header className="mb-8 border-b-[1.5px] border-encre pb-4">
      <p className="text-sm uppercase tracking-widest text-crayon">{surtitre}</p>
      <h1 className="reveler text-4xl font-semibold sm:text-5xl">{children}</h1>
    </header>
  )
}
