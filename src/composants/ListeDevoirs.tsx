import { useDonnees } from '../donnees/ctx'
import type { Devoir } from '../donnees/types'
import { echeance, joursAvant } from '../lib/dates'
import { trouver } from '../lib/matieres'
import { Pastille } from './Matiere'

export function ListeDevoirs({ devoirs }: { devoirs: Devoir[] }) {
  const { donnees, basculerDevoir } = useDonnees()
  if (devoirs.length === 0) return <p className="text-crayon">Rien à rendre. Profites-en !</p>
  return (
    <ul className="flex flex-col gap-1">
      {devoirs.map((d) => {
        const enRetard = !d.fait && joursAvant(d.pour) < 0
        return (
          <li key={d.id}>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-papier">
              <input type="checkbox" checked={d.fait} onChange={() => basculerDevoir(d.id)} className="mt-0.5 size-5 shrink-0 accent-sapin" />
              <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                <span className="barre-stylo" data-fait={d.fait}>{d.titre}</span>
                <Pastille matiere={trouver(donnees.matieres, d.matiere_id)} />
              </span>
              <span className={`shrink-0 text-sm ${enRetard ? 'font-bold text-terracotta-fonce' : 'text-sapin'}`}>
                {echeance(d.pour)}
              </span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}
