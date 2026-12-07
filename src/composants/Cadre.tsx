import { NavLink, Outlet } from 'react-router'
import { AjoutRapide } from './AjoutRapide'

const liens = [
  { to: '/', label: "Aujourd'hui" },
  { to: '/emploi-du-temps', label: 'Emploi du temps' },
  { to: '/notes', label: 'Notes' },
  { to: '/devoirs', label: 'Devoirs' },
]

export function Cadre({ modeDemo, onDeconnexion }: { modeDemo: boolean; onDeconnexion?: () => void }) {
  return (
    <div className="min-h-screen">
      {modeDemo && (
        <p className="bg-encre px-4 py-2 text-center text-sm text-papier">
          Mode démo : données d'essai, rien n'est enregistré.
        </p>
      )}
      <nav className="border-b border-trait bg-feuille">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
          <span className="flex items-center gap-2 text-2xl font-semibold" style={{ fontFamily: 'var(--font-titre)' }}>
            <img src="/favicon.svg" alt="" className="size-7" />
            EduPlan
          </span>
          <ul className="flex flex-wrap gap-1">
            {liens.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end
                  className={({ isActive }) =>
                    `pulse relative inline-flex min-h-11 items-center px-3 no-underline transition-colors after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-sapin after:transition-transform after:duration-300 ${
                      isActive ? 'text-encre after:scale-x-100' : 'text-crayon hover:text-encre after:scale-x-0'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {onDeconnexion && (
            <button type="button" onClick={onDeconnexion} className="ml-auto min-h-11 px-3 text-crayon hover:text-encre">
              Se déconnecter
            </button>
          )}
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-6 pt-10 pb-28">
        <Outlet />
      </main>
      <AjoutRapide />
    </div>
  )
}
