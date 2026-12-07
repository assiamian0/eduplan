import { useState } from 'react'
import { Carte, TitrePage } from '../composants/Carte'
import { ListeDevoirs } from '../composants/ListeDevoirs'
import { FOND, trouver } from '../lib/matieres'
import { useDonnees } from '../donnees/ctx'
import { jourIso, jourSemaine, joursAvant } from '../lib/dates'

function maintenant(d: Date) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function Aujourdhui() {
  const { donnees } = useDonnees()
  const [instant] = useState(() => new Date())
  const jour = jourSemaine(instant)
  const heure = maintenant(instant)
  const cours = donnees.creneaux.filter((c) => c.jour === jour).sort((a, b) => a.debut.localeCompare(b.debut))
  const devoirs = donnees.devoirs
    .filter((d) => joursAvant(d.pour) >= -1 && joursAvant(d.pour) <= 7)
    .sort((a, b) => a.pour.localeCompare(b.pour))
  const faits = devoirs.filter((d) => d.fait).length
  const revision = donnees.revisions.find((r) => r.statut === 'planifiee' && r.debut.slice(0, 10) >= jourIso())
  const examen = donnees.evenements
    .filter((e) => e.type === 'examen' && joursAvant(e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))[0]
  const dateLongue = instant.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="entree">
      <TitrePage surtitre={dateLongue}>Salut {donnees.profil.prenom}</TitrePage>
      <div className="grid gap-6 lg:grid-cols-3">
        <Carte titre="Mes cours">
          {cours.length === 0 ? (
            <p className="text-crayon">Pas de cours aujourd'hui.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {cours.map((c) => {
                const m = trouver(donnees.matieres, c.matiere_id)
                const enCours = c.debut <= heure && heure < c.fin
                const passe = c.fin <= heure
                return (
                  <li
                    key={c.id}
                    className={`rounded-lg p-3 transition-opacity ${m ? FOND[m.couleur] : ''} ${enCours ? 'outline-2 outline-sapin' : ''} ${passe ? 'opacity-55' : ''}`}
                  >
                    <b>{m?.nom}</b>
                    <span className="block text-sm">
                      {c.debut} – {c.fin}
                      {c.salle && ` · salle ${c.salle}`}
                      {enCours && ' · maintenant'}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Carte>

        <Carte titre="À rendre cette semaine">
          <ListeDevoirs devoirs={devoirs} />
          <div className="mt-5 h-2 rounded bg-piste" aria-hidden="true">
            <div
              className="h-2 rounded bg-sapin transition-[width] duration-300 ease-doux"
              style={{ width: `${devoirs.length ? (faits / devoirs.length) * 100 : 0}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-crayon">{faits} sur {devoirs.length} faits</p>
        </Carte>

        <Carte titre="Révision et examens">
          {revision ? (
            <div className="flex flex-col items-center gap-2 text-center">
              <svg width="120" height="120" viewBox="0 0 120 120" className="respire" aria-hidden="true">
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-piste)" strokeWidth="10" />
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-sapin)" strokeWidth="10" strokeLinecap="round" strokeDasharray="314" strokeDashoffset="80" transform="rotate(-90 60 60)" />
                <text x="60" y="68" textAnchor="middle" fontFamily="var(--font-titre)" fontSize="24" fill="var(--color-encre)">
                  {revision.duree_min} min
                </text>
              </svg>
              <p>
                <b>{trouver(donnees.matieres, revision.matiere_id)?.nom}</b> · {revision.objectif}
                <span className="block text-sm text-crayon">
                  {revision.debut.slice(0, 10) === jourIso() ? "aujourd'hui" : 'demain'} à {revision.debut.slice(11, 16)}
                </span>
              </p>
            </div>
          ) : (
            <p className="text-crayon">Aucune révision prévue.</p>
          )}
          {examen && (
            <p className="mt-5 border-t border-trait pt-4">
              <span className="text-3xl" style={{ fontFamily: 'var(--font-titre)' }}>J-{joursAvant(examen.date)}</span>
              <span className="block text-sm text-crayon">{examen.titre}</span>
            </p>
          )}
        </Carte>
      </div>
    </div>
  )
}
