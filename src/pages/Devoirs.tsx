import { useState, type FormEvent } from 'react'
import { Carte, TitrePage } from '../composants/Carte'
import { ListeDevoirs } from '../composants/ListeDevoirs'
import { useDonnees } from '../donnees/ctx'
import { jourIso } from '../lib/dates'

export default function Devoirs() {
  const { donnees, ajouterDevoir } = useDonnees()
  const [titre, setTitre] = useState('')
  const [matiere, setMatiere] = useState(donnees.matieres[0]?.id ?? '')
  const [pour, setPour] = useState(jourIso(1))
  const tries = [...donnees.devoirs].sort((a, b) => a.pour.localeCompare(b.pour))
  const aFaire = tries.filter((d) => !d.fait)
  const faits = tries.filter((d) => d.fait)

  const soumettre = async (e: FormEvent) => {
    e.preventDefault()
    if (!titre.trim()) return
    const envoi = ajouterDevoir({ titre: titre.trim(), matiere_id: matiere || null, pour })
    setTitre('')
    await envoi
  }
  const champ = 'min-h-11 rounded-lg border border-trait bg-papier px-3'

  return (
    <div className="entree">
      <TitrePage surtitre="Devoirs">
        Il te reste {aFaire.length} devoir{aFaire.length > 1 ? 's' : ''}
      </TitrePage>
      <div className="flex flex-col gap-6">
        <Carte titre="Nouveau devoir">
          <form onSubmit={soumettre} className="flex flex-wrap items-end gap-3">
            <label className="flex flex-1 basis-64 flex-col gap-1 text-sm">
              Quoi ?
              <input required className={champ} placeholder="Exercice 12 p. 84" value={titre} onChange={(e) => setTitre(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Matière
              <select className={champ} value={matiere} onChange={(e) => setMatiere(e.target.value)}>
                {donnees.matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Pour le
              <input type="date" className={champ} value={pour} onChange={(e) => setPour(e.target.value)} />
            </label>
            <button type="submit" className="pulse min-h-11 rounded-lg bg-sapin px-5 font-bold text-papier">Ajouter</button>
          </form>
        </Carte>
        <Carte titre="À faire"><ListeDevoirs devoirs={aFaire} /></Carte>
        {faits.length > 0 && <Carte titre="Faits"><ListeDevoirs devoirs={faits} /></Carte>}
      </div>
    </div>
  )
}
