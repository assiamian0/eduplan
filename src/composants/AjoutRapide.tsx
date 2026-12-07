import { useRef, useState, type FormEvent } from 'react'
import { useDonnees } from '../donnees/ctx'
import { jourIso, jourSemaine } from '../lib/dates'

type Etape = 'choix' | 'devoir' | 'note'

/** Date du prochain cours de la matière (après aujourd'hui), ou demain par défaut. */
function prochainCours(jours: number[], aujourdHui = new Date()): string {
  const j = jourSemaine(aujourdHui)
  for (let ecart = 1; ecart <= 7; ecart++) {
    const cible = ((j - 1 + ecart) % 7) + 1
    if (jours.includes(cible)) return jourIso(ecart, aujourdHui)
  }
  return jourIso(1, aujourdHui)
}

/**
 * Bouton « + » unique pour tout ajouter.
 * Loi de Fitts : grande cible, toujours au même endroit, dans le coin sous le pouce.
 * Loi de Hick : deux choix seulement, puis un formulaire court déjà pré-rempli.
 */
export function AjoutRapide() {
  const { donnees, ajouterDevoir, ajouterNote } = useDonnees()
  const fenetre = useRef<HTMLDialogElement>(null)
  const [etape, setEtape] = useState<Etape>('choix')
  const [matiere, setMatiere] = useState('')
  const [texte, setTexte] = useState('')
  const [valeur, setValeur] = useState('')
  const [coef, setCoef] = useState('1')
  const [pour, setPour] = useState('')

  // Matière proposée : le cours en cours ou le dernier de la journée
  const matiereProbable = () => {
    const maintenant = new Date().toTimeString().slice(0, 5)
    const duJour = donnees.creneaux
      .filter((c) => c.jour === jourSemaine() && c.debut <= maintenant)
      .sort((a, b) => b.debut.localeCompare(a.debut))
    return duJour[0]?.matiere_id ?? donnees.matieres[0]?.id ?? ''
  }

  const choisirMatiere = (id: string) => {
    setMatiere(id)
    setPour(prochainCours(donnees.creneaux.filter((c) => c.matiere_id === id).map((c) => c.jour)))
  }

  const ouvrir = () => {
    setEtape('choix')
    setTexte('')
    setValeur('')
    setCoef('1')
    choisirMatiere(matiereProbable())
    fenetre.current?.showModal()
  }
  const fermer = () => fenetre.current?.close()

  const soumettre = (e: FormEvent) => {
    e.preventDefault()
    if (etape === 'devoir' && texte.trim()) {
      ajouterDevoir({ titre: texte.trim(), matiere_id: matiere || null, pour }).catch(() => {})
    }
    if (etape === 'note') {
      const v = Number(valeur.replace(',', '.'))
      if (Number.isNaN(v) || v < 0 || v > 20) return
      ajouterNote({
        matiere_id: matiere, valeur: v, sur: 20, coefficient: Number(coef.replace(',', '.')) || 1,
        type: 'controle', intitule: texte.trim() || null, date: jourIso(), periode: 1,
      }).catch(() => {})
    }
    fermer() // Seuil de Doherty : la fenêtre se ferme aussitôt, l'enregistrement suit
  }

  const champ = 'min-h-12 rounded-lg border border-trait bg-papier px-3 text-base'
  const grosChoix = 'pulse agrandir flex min-h-24 flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-trait bg-papier p-4 text-lg font-bold'

  return (
    <>
      <button
        type="button"
        onClick={ouvrir}
        aria-label="Ajouter un devoir ou une note"
        className="pulse elastique fixed right-6 bottom-6 z-20 flex size-16 items-center justify-center rounded-full bg-sapin text-papier shadow-lg hover:scale-105"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>

      <dialog
        ref={fenetre}
        className="fenetre m-auto w-[min(92vw,440px)] rounded-2xl border border-trait bg-feuille p-6 text-encre"
        onClick={(e) => e.target === fenetre.current && fermer()}
      >
        {etape === 'choix' ? (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Ajouter…</h2>
            <div className="flex gap-3">
              <button type="button" className={grosChoix} onClick={() => setEtape('devoir')}>
                Un devoir
                <span className="text-sm font-normal text-crayon">à rendre</span>
              </button>
              <button type="button" className={grosChoix} onClick={() => setEtape('note')}>
                Une note
                <span className="text-sm font-normal text-crayon">reçue</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={soumettre} className="entree flex flex-col gap-3">
            <h2 className="text-2xl font-semibold">{etape === 'devoir' ? 'Nouveau devoir' : 'Nouvelle note'}</h2>
            {etape === 'devoir' ? (
              <label className="flex flex-col gap-1 text-sm">
                Quoi ?
                <input autoFocus required className={champ} placeholder="Exercice 12 p. 84" value={texte} onChange={(e) => setTexte(e.target.value)} />
              </label>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-sm">
                  Note sur 20
                  <input autoFocus required inputMode="decimal" className={champ} value={valeur} onChange={(e) => setValeur(e.target.value)} />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  Coefficient
                  <input inputMode="decimal" className={champ} value={coef} onChange={(e) => setCoef(e.target.value)} />
                </label>
              </div>
            )}
            <label className="flex flex-col gap-1 text-sm">
              Matière
              <select className={champ} value={matiere} onChange={(e) => choisirMatiere(e.target.value)}>
                {donnees.matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
              </select>
            </label>
            {etape === 'devoir' && (
              <label className="flex flex-col gap-1 text-sm">
                Pour le (prochain cours proposé)
                <input type="date" className={champ} value={pour} onChange={(e) => setPour(e.target.value)} />
              </label>
            )}
            <div className="mt-2 flex gap-3">
              <button type="button" className="pulse min-h-12 flex-1 rounded-lg border border-trait" onClick={() => setEtape('choix')}>
                Retour
              </button>
              <button type="submit" className="pulse min-h-12 flex-[2] rounded-lg bg-sapin font-bold text-papier">
                Ajouter
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  )
}
