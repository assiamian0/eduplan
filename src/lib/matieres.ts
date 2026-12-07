import type { CouleurMatiere, Matiere } from '../donnees/types'

export const FOND: Record<CouleurMatiere, string> = {
  sauge: 'bg-sauge',
  sable: 'bg-sable',
  'bleu-gris': 'bg-bleu-gris',
  terracotta: 'bg-terracotta',
  lilas: 'bg-lilas',
}

export function trouver(matieres: Matiere[], id: string | null) {
  return matieres.find((m) => m.id === id)
}
