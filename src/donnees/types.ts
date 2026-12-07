export type CouleurMatiere = 'sauge' | 'sable' | 'bleu-gris' | 'terracotta' | 'lilas'

export type Profil = {
  id: string
  prenom: string
  niveau: 'seconde' | 'premiere' | 'terminale'
  etablissement: string | null
}

export type Matiere = {
  id: string
  nom: string
  couleur: CouleurMatiere
  coefficient: number
  professeur: string | null
}

export type Creneau = {
  id: string
  matiere_id: string
  jour: number // 1 = lundi
  debut: string // "08:00"
  fin: string
  salle: string | null
  semaine: 'toutes' | 'A' | 'B'
}

export type Note = {
  id: string
  matiere_id: string
  valeur: number
  sur: number
  coefficient: number
  type: 'devoir' | 'controle' | 'oral' | 'tp' | 'examen'
  intitule: string | null
  date: string // "2026-12-07"
  periode: number
}

export type Devoir = {
  id: string
  matiere_id: string | null
  titre: string
  pour: string
  fait: boolean
}

export type SessionRevision = {
  id: string
  matiere_id: string | null
  debut: string // ISO
  duree_min: number
  objectif: string | null
  statut: 'planifiee' | 'en_cours' | 'faite'
}

export type Evenement = {
  id: string
  titre: string
  date: string
  type: 'examen' | 'perso' | 'sortie'
}

export type Donnees = {
  profil: Profil
  matieres: Matiere[]
  creneaux: Creneau[]
  notes: Note[]
  devoirs: Devoir[]
  revisions: SessionRevision[]
  evenements: Evenement[]
}

export type NouveauDevoir = Pick<Devoir, 'matiere_id' | 'titre' | 'pour'>
export type NouvelleNote = Pick<Note, 'matiere_id' | 'valeur' | 'sur' | 'coefficient' | 'type' | 'intitule' | 'date' | 'periode'>

/** Ce que l'application attend de la source de données, qu'elle soit locale (démo) ou Supabase. */
export interface Depot {
  charger(): Promise<Donnees>
  basculerDevoir(id: string, fait: boolean): Promise<void>
  ajouterDevoir(devoir: NouveauDevoir): Promise<Devoir>
  ajouterNote(note: NouvelleNote): Promise<Note>
}
