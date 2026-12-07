import { createContext, useContext } from 'react'
import type { Donnees, NouveauDevoir, NouvelleNote } from './types'

export type Contexte = {
  donnees: Donnees
  basculerDevoir: (id: string) => void
  ajouterDevoir: (d: NouveauDevoir) => Promise<void>
  ajouterNote: (n: NouvelleNote) => Promise<void>
}

export const Ctx = createContext<Contexte | null>(null)

export function useDonnees() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useDonnees doit être utilisé dans FournisseurDonnees')
  return ctx
}
