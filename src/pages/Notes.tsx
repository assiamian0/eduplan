import { useState, type FormEvent } from 'react'
import { Carte, TitrePage } from '../composants/Carte'
import { FOND } from '../lib/matieres'
import { useDonnees } from '../donnees/ctx'
import { jourIso } from '../lib/dates'
import { formater, moyenne, moyenneGenerale, noteNecessaire } from '../lib/moyennes'

export default function Notes() {
  const { donnees, ajouterNote } = useDonnees()
  const [periode, setPeriode] = useState(1)
  const notes = donnees.notes.filter((n) => n.periode === periode)
  const generale = moyenneGenerale(donnees.matieres, notes)

  const [matiereSim, setMatiereSim] = useState(donnees.matieres[0]?.id ?? '')
  const [cible, setCible] = useState(12)
  const [coefSim, setCoefSim] = useState(2)
  const notesSim = notes.filter((n) => n.matiere_id === matiereSim)
  const necessaire = noteNecessaire(notesSim, cible, coefSim)

  const [formulaire, setFormulaire] = useState({ matiere_id: donnees.matieres[0]?.id ?? '', valeur: '', coefficient: '1', intitule: '' })
  const [envoi, setEnvoi] = useState(false)
  const soumettre = async (e: FormEvent) => {
    e.preventDefault()
    const valeur = Number(formulaire.valeur.replace(',', '.'))
    if (Number.isNaN(valeur) || valeur < 0 || valeur > 20) return
    setEnvoi(true)
    const envoiNote = ajouterNote({
      matiere_id: formulaire.matiere_id,
      valeur,
      sur: 20,
      coefficient: Number(formulaire.coefficient.replace(',', '.')) || 1,
      type: 'controle',
      intitule: formulaire.intitule || null,
      date: jourIso(),
      periode,
    })
    setFormulaire((f) => ({ ...f, valeur: '', intitule: '' }))
    await envoiNote.finally(() => setEnvoi(false))
  }

  const champ = 'min-h-11 rounded-lg border border-trait bg-papier px-3'

  return (
    <div className="entree">
      <TitrePage surtitre="Notes et moyennes">
        {formater(generale)} <span className="text-2xl text-crayon">/20 de moyenne générale</span>
      </TitrePage>

      <div className="mb-6 flex gap-2">
        {[1, 2, 3].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriode(p)}
            className={`pulse min-h-11 rounded-lg px-4 ${p === periode ? 'bg-encre text-papier' : 'border border-trait bg-feuille hover:bg-papier'}`}
          >
            Trimestre {p}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Carte titre="Par matière">
          <ul className="flex flex-col divide-y divide-piste">
            {donnees.matieres.map((m) => {
              const ns = notes.filter((n) => n.matiere_id === m.id)
              const moy = moyenne(ns)
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className={`size-3 rounded-full ${FOND[m.couleur]}`} aria-hidden="true" />
                  <span className="min-w-36 font-bold">{m.nom}</span>
                  <span className="text-sm text-crayon">coef {m.coefficient}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {ns.map((n) => (
                      <span key={n.id} title={n.intitule ?? ''} className="rounded bg-papier px-1.5 text-sm">
                        {n.valeur.toLocaleString('fr-FR')}
                        {n.coefficient !== 1 && <sub className="text-crayon"> ×{n.coefficient}</sub>}
                      </span>
                    ))}
                  </span>
                  <span className={`ml-auto text-xl ${moy !== null && moy < 10 ? 'text-terracotta-fonce' : ''}`} style={{ fontFamily: 'var(--font-titre)' }}>
                    {formater(moy)}
                  </span>
                </li>
              )
            })}
          </ul>
        </Carte>

        <div className="flex flex-col gap-6">
          <Carte titre="Quelle note me faut-il ?">
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-sm">
                Matière
                <select className={champ} value={matiereSim} onChange={(e) => setMatiereSim(e.target.value)}>
                  {donnees.matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Je vise {cible}/20 de moyenne
                <input type="range" min={8} max={18} step={0.5} value={cible} onChange={(e) => setCible(Number(e.target.value))} className="accent-sapin" />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Coefficient du prochain contrôle : {coefSim}
                <input type="range" min={1} max={4} step={1} value={coefSim} onChange={(e) => setCoefSim(Number(e.target.value))} className="accent-sapin" />
              </label>
              <p className="mt-2 rounded-lg bg-papier p-4 text-center" aria-live="polite">
                {necessaire <= 0 ? (
                  <>C'est déjà dans la poche.</>
                ) : necessaire > 20 ? (
                  <>Même avec 20, ce sera juste. Vise un peu plus bas ou mise sur plusieurs notes.</>
                ) : (
                  <>
                    Il te faut
                    <span key={necessaire.toFixed(2)} className="reveler block text-4xl" style={{ fontFamily: 'var(--font-titre)' }}>
                      {formater(necessaire)}
                    </span>
                    au prochain contrôle
                  </>
                )}
              </p>
            </div>
          </Carte>

          <Carte titre="Ajouter une note">
            <form onSubmit={soumettre} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-sm">
                Matière
                <select className={champ} value={formulaire.matiere_id} onChange={(e) => setFormulaire({ ...formulaire, matiere_id: e.target.value })}>
                  {donnees.matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-sm">
                  Note sur 20
                  <input required inputMode="decimal" className={champ} value={formulaire.valeur} onChange={(e) => setFormulaire({ ...formulaire, valeur: e.target.value })} />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  Coefficient
                  <input inputMode="decimal" className={champ} value={formulaire.coefficient} onChange={(e) => setFormulaire({ ...formulaire, coefficient: e.target.value })} />
                </label>
              </div>
              <label className="flex flex-col gap-1 text-sm">
                Intitulé (facultatif)
                <input className={champ} value={formulaire.intitule} onChange={(e) => setFormulaire({ ...formulaire, intitule: e.target.value })} />
              </label>
              <button type="submit" disabled={envoi} className="pulse min-h-11 rounded-lg bg-sapin px-4 font-bold text-papier disabled:opacity-60">
                Ajouter
              </button>
            </form>
          </Carte>
        </div>
      </div>
    </div>
  )
}
