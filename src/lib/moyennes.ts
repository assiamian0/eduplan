import type { Matiere, Note } from '../donnees/types'

/** Moyenne pondérée sur 20 d'une liste de notes, ou null s'il n'y en a pas. */
export function moyenne(notes: Note[]): number | null {
  let total = 0
  let poids = 0
  for (const n of notes) {
    total += (n.valeur / n.sur) * 20 * n.coefficient
    poids += n.coefficient
  }
  return poids === 0 ? null : total / poids
}

export function moyenneGenerale(matieres: Matiere[], notes: Note[]): number | null {
  let total = 0
  let poids = 0
  for (const m of matieres) {
    const moy = moyenne(notes.filter((n) => n.matiere_id === m.id))
    if (moy === null) continue
    total += moy * m.coefficient
    poids += m.coefficient
  }
  return poids === 0 ? null : total / poids
}

/**
 * Note (sur 20) qu'il faut obtenir à une prochaine évaluation de coefficient `coef`
 * pour atteindre `cible` de moyenne dans la matière.
 */
export function noteNecessaire(notes: Note[], cible: number, coef: number): number {
  let total = 0
  let poids = 0
  for (const n of notes) {
    total += (n.valeur / n.sur) * 20 * n.coefficient
    poids += n.coefficient
  }
  return (cible * (poids + coef) - total) / coef
}

export const formater = (n: number | null) =>
  n === null ? '–' : n.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
