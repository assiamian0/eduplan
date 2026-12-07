import type { Matiere } from '../donnees/types'
import { FOND } from '../lib/matieres'

export function Pastille({ matiere }: { matiere?: Matiere }) {
  if (!matiere) return null
  return <span className={`rounded-full px-2 py-px text-xs ${FOND[matiere.couleur]}`}>{matiere.nom}</span>
}
