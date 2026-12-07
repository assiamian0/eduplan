import { jourIso } from '../lib/dates'
import type { Depot, Donnees, Devoir, Note } from './types'

/** Données d'essai, calquées sur supabase/seed.sql. Les dates suivent le jour actuel. */
function donneesDemo(): Donnees {
  const m = (id: string, nom: string, couleur: Donnees['matieres'][number]['couleur'], coefficient: number, professeur: string) => ({
    id, nom, couleur, coefficient, professeur,
  })
  const matieres = [
    m('maths', 'Maths', 'sauge', 4, 'M. Durand'),
    m('francais', 'Français', 'sable', 4, 'Mme Leroy'),
    m('anglais', 'Anglais', 'bleu-gris', 3, 'Mme Smith'),
    m('histoire', 'Histoire-Géo', 'terracotta', 3, 'M. Bernard'),
    m('svt', 'SVT', 'lilas', 2, 'Mme Petit'),
    m('physique', 'Physique-Chimie', 'sauge', 3, 'M. Moreau'),
  ]
  let i = 0
  const c = (matiere_id: string, jour: number, debut: string, fin: string, salle: string, semaine: 'toutes' | 'A' | 'B' = 'toutes') => ({
    id: `c${i++}`, matiere_id, jour, debut, fin, salle, semaine,
  })
  const n = (matiere_id: string, valeur: number, coefficient: number, type: Note['type'], intitule: string, il_y_a: number): Note => ({
    id: `n${i++}`, matiere_id, valeur, sur: 20, coefficient, type, intitule, date: jourIso(-il_y_a), periode: 1,
  })
  const d = (matiere_id: string, titre: string, dans: number, fait = false): Devoir => ({
    id: `d${i++}`, matiere_id, titre, pour: jourIso(dans), fait,
  })
  const aujourdHui = jourIso()
  return {
    profil: { id: 'demo', prenom: 'Inès', niveau: 'premiere', etablissement: 'Lycée Victor Hugo' },
    matieres,
    creneaux: [
      c('maths', 1, '08:00', '10:00', 'B12'), c('francais', 1, '10:15', '12:15', 'A04'), c('anglais', 1, '14:00', '15:00', 'A03'),
      c('histoire', 2, '08:00', '10:00', 'C21'), c('physique', 2, '10:15', '12:15', 'Labo 2'), c('svt', 2, '14:00', '16:00', 'Labo 1', 'A'),
      c('maths', 3, '08:00', '10:00', 'B12'), c('anglais', 3, '10:15', '11:15', 'A03'),
      c('francais', 4, '08:00', '10:00', 'A04'), c('histoire', 4, '10:15', '11:15', 'C21'), c('physique', 4, '14:00', '16:00', 'Labo 2', 'B'),
      c('maths', 5, '08:00', '09:00', 'B12'), c('svt', 5, '09:00', '10:00', 'Labo 1'), c('francais', 5, '10:15', '12:15', 'A04'),
    ],
    notes: [
      n('maths', 12, 2, 'controle', 'Fonctions', 40), n('maths', 15.5, 1, 'devoir', 'DM suites', 25), n('maths', 9, 2, 'controle', 'Dérivation', 10),
      n('francais', 14, 2, 'controle', 'Commentaire', 35), n('francais', 16, 1, 'oral', 'Exposé', 15),
      n('anglais', 17, 1, 'oral', 'Présentation', 30), n('anglais', 13.5, 2, 'controle', 'Compréhension', 8),
      n('histoire', 11, 2, 'controle', 'Révolution', 28), n('histoire', 13, 1, 'devoir', 'Croquis', 12),
      n('svt', 15, 1, 'tp', 'Microscope', 20),
      n('physique', 8.5, 2, 'controle', 'Mécanique', 18), n('physique', 12, 1, 'tp', 'Titrage', 5),
    ],
    devoirs: [
      d('francais', 'Lire le chapitre 3', 1, true), d('maths', 'Exercice 12 p. 84', 2), d('physique', 'Compte rendu de TP', 3),
      d('svt', 'Exposé sur les volcans', 6), d('anglais', 'Vocabulaire unité 5', 1), d('histoire', 'Fiche de révision chapitre 2', -1, true),
    ],
    revisions: [
      { id: 'r1', matiere_id: 'maths', debut: `${aujourdHui}T17:30`, duree_min: 25, objectif: 'Revoir la dérivation', statut: 'planifiee' },
      { id: 'r2', matiere_id: 'physique', debut: `${jourIso(1)}T18:00`, duree_min: 50, objectif: 'Exercices de mécanique', statut: 'planifiee' },
    ],
    evenements: [
      { id: 'e1', titre: 'Bac blanc de maths', date: jourIso(12), type: 'examen' },
      { id: 'e2', titre: 'Contrôle de physique', date: jourIso(5), type: 'examen' },
    ],
  }
}

/** Dépôt en mémoire : rien n'est enregistré, un rechargement de la page remet les données d'essai. */
export function depotDemo(): Depot {
  const donnees = donneesDemo()
  let compteur = 0
  return {
    charger: async () => structuredClone(donnees),
    basculerDevoir: async (id, fait) => {
      const d = donnees.devoirs.find((x) => x.id === id)
      if (d) d.fait = fait
    },
    ajouterDevoir: async (nouveau) => {
      const devoir = { ...nouveau, id: `nd${compteur++}`, fait: false }
      donnees.devoirs.push(devoir)
      return devoir
    },
    ajouterNote: async (nouvelle) => {
      const note = { ...nouvelle, id: `nn${compteur++}` }
      donnees.notes.push(note)
      return note
    },
  }
}
