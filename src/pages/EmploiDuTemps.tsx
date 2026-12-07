import { useState } from 'react'
import { TitrePage } from '../composants/Carte'
import { FOND, trouver } from '../lib/matieres'
import { useDonnees } from '../donnees/ctx'
import { jourSemaine, NOMS_JOURS } from '../lib/dates'

const DEBUT = 8 * 60
const FIN = 18 * 60
const PX_MIN = 1.1
const minutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))

export default function EmploiDuTemps() {
  const { donnees } = useDonnees()
  const [semaine, setSemaine] = useState<'A' | 'B'>('A')
  const [vue, setVue] = useState<'semaine' | 'jour'>('semaine')
  const [jour, setJour] = useState(Math.min(jourSemaine(), 5))
  const jours = vue === 'semaine' ? [1, 2, 3, 4, 5] : [jour]
  const visibles = donnees.creneaux.filter((c) => c.semaine === 'toutes' || c.semaine === semaine)

  const bouton = (actif: boolean) =>
    `pulse min-h-11 rounded-lg px-4 ${actif ? 'bg-encre text-papier' : 'bg-feuille border border-trait hover:bg-papier'}`

  return (
    <div className="entree">
      <TitrePage surtitre="Emploi du temps">Ma semaine</TitrePage>
      <div className="mb-6 flex flex-wrap gap-2">
        <button type="button" className={bouton(vue === 'semaine')} onClick={() => setVue('semaine')}>Semaine</button>
        <button type="button" className={bouton(vue === 'jour')} onClick={() => setVue('jour')}>Jour</button>
        <span className="mx-2 w-px bg-trait" />
        <button type="button" className={bouton(semaine === 'A')} onClick={() => setSemaine('A')}>Semaine A</button>
        <button type="button" className={bouton(semaine === 'B')} onClick={() => setSemaine('B')}>Semaine B</button>
        {vue === 'jour' && (
          <select
            aria-label="Jour"
            value={jour}
            onChange={(e) => setJour(Number(e.target.value))}
            className="min-h-11 rounded-lg border border-trait bg-feuille px-3"
          >
            {NOMS_JOURS.slice(0, 5).map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
          </select>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-trait bg-feuille p-4">
        <div className="grid min-w-[560px] gap-2" style={{ gridTemplateColumns: `48px repeat(${jours.length}, minmax(0, 1fr))` }}>
          <div />
          {jours.map((j) => (
            <p key={j} className={`pb-2 text-center text-sm uppercase tracking-widest ${j === jourSemaine() ? 'font-bold text-sapin' : 'text-crayon'}`}>
              {NOMS_JOURS[j - 1]}
            </p>
          ))}
          <div className="relative" style={{ height: (FIN - DEBUT) * PX_MIN }}>
            {Array.from({ length: (FIN - DEBUT) / 60 + 1 }, (_, i) => (
              <span key={i} className="absolute right-1 -translate-y-1/2 text-xs text-crayon" style={{ top: i * 60 * PX_MIN }}>
                {8 + i}h
              </span>
            ))}
          </div>
          {jours.map((j) => (
            <div key={j} className="relative border-l border-piste" style={{ height: (FIN - DEBUT) * PX_MIN }}>
              {visibles
                .filter((c) => c.jour === j)
                .map((c) => {
                  const m = trouver(donnees.matieres, c.matiere_id)
                  return (
                    <div
                      key={c.id}
                      className={`entree agrandir absolute inset-x-1 overflow-hidden rounded-lg p-2 text-sm hover:z-10 ${m ? FOND[m.couleur] : ''}`}
                      style={{ top: (minutes(c.debut) - DEBUT) * PX_MIN, height: (minutes(c.fin) - minutes(c.debut)) * PX_MIN - 4 }}
                    >
                      <b className="block">{m?.nom}</b>
                      {c.debut} – {c.fin}
                      {c.salle && ` · ${c.salle}`}
                    </div>
                  )
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
