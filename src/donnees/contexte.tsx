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
      const devoir = await depot.ajouterDevoir(nouveau)
      setDonnees((d) => (d ? { ...d, devoirs: [...d.devoirs, devoir] } : d))
    },
    [depot],
  )

  const ajouterNote = useCallback(
    async (nouvelle: Parameters<Depot['ajouterNote']>[0]) => {
      const note = await depot.ajouterNote(nouvelle)
      setDonnees((d) => (d ? { ...d, notes: [...d.notes, note] } : d))
    },
    [depot],
  )

  if (erreur) return <p className="p-8 text-terracotta-fonce">Oups, impossible de charger tes données : {erreur}</p>
  if (!donnees) return <p className="p-8 text-crayon">Chargement…</p>
  return <Ctx.Provider value={{ donnees, basculerDevoir, ajouterDevoir, ajouterNote }}>{children}</Ctx.Provider>
}
