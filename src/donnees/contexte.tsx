import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Ctx } from './ctx'
import type { Depot, Donnees } from './types'

export function FournisseurDonnees({ depot, children }: { depot: Depot; children: ReactNode }) {
  const [donnees, setDonnees] = useState<Donnees | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    depot.charger().then(setDonnees, (e: Error) => setErreur(e.message))
  }, [depot])

  const basculerDevoir = useCallback(
    (id: string) => {
      setDonnees((d) => {
        if (!d) return d
        const devoir = d.devoirs.find((x) => x.id === id)
        if (devoir) depot.basculerDevoir(id, !devoir.fait).catch((e: Error) => setErreur(e.message))
        return { ...d, devoirs: d.devoirs.map((x) => (x.id === id ? { ...x, fait: !x.fait } : x)) }
      })
    },
    [depot],
  )

  const ajouterDevoir = useCallback(
    async (nouveau: Parameters<Depot['ajouterDevoir']>[0]) => {
      // Seuil de Doherty : on affiche tout de suite, puis on remplace par la version enregistrée
      const temporaire = { ...nouveau, id: `tmp-${crypto.randomUUID()}`, fait: false }
      setDonnees((d) => (d ? { ...d, devoirs: [...d.devoirs, temporaire] } : d))
      try {
        const devoir = await depot.ajouterDevoir(nouveau)
        setDonnees((d) => (d ? { ...d, devoirs: d.devoirs.map((x) => (x.id === temporaire.id ? devoir : x)) } : d))
      } catch (e) {
        setDonnees((d) => (d ? { ...d, devoirs: d.devoirs.filter((x) => x.id !== temporaire.id) } : d))
        throw e
      }
    },
    [depot],
  )

  const ajouterNote = useCallback(
    async (nouvelle: Parameters<Depot['ajouterNote']>[0]) => {
      const temporaire = { ...nouvelle, id: `tmp-${crypto.randomUUID()}` }
      setDonnees((d) => (d ? { ...d, notes: [...d.notes, temporaire] } : d))
      try {
        const note = await depot.ajouterNote(nouvelle)
        setDonnees((d) => (d ? { ...d, notes: d.notes.map((x) => (x.id === temporaire.id ? note : x)) } : d))
      } catch (e) {
        setDonnees((d) => (d ? { ...d, notes: d.notes.filter((x) => x.id !== temporaire.id) } : d))
        throw e
      }
    },
    [depot],
  )

  if (erreur) return <p className="p-8 text-terracotta-fonce">Oups, impossible de charger tes données : {erreur}</p>
  if (!donnees)
    return (
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-24 lg:grid-cols-3" aria-busy="true" aria-label="Chargement">
        <div className="squelette h-64" />
        <div className="squelette h-64" />
        <div className="squelette h-64" />
      </div>
    )
  return <Ctx.Provider value={{ donnees, basculerDevoir, ajouterDevoir, ajouterNote }}>{children}</Ctx.Provider>
}
