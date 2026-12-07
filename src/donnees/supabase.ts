import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Depot, Donnees, Note } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const cle = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** Client Supabase, ou null si les variables d'environnement ne sont pas définies (mode démo). */
export const supabase: SupabaseClient | null = url && cle ? createClient(url, cle) : null

const heure = (t: string) => t.slice(0, 5)

export function depotSupabase(client: SupabaseClient, utilisateurId: string): Depot {
  const verifier = <T,>({ data, error }: { data: T | null; error: unknown }): T => {
    if (error) throw error
    return data as T
  }
  return {
    async charger(): Promise<Donnees> {
      const [profil, matieres, creneaux, notes, devoirs, revisions, evenements] = await Promise.all([
        client.from('profils').select('id, prenom, niveau, etablissement').eq('id', utilisateurId).single(),
        client.from('matieres').select('*').order('nom'),
        client.from('creneaux').select('*').order('jour').order('debut'),
        client.from('notes').select('*').order('date'),
        client.from('devoirs').select('*').order('pour'),
        client.from('sessions_revision').select('*').order('debut'),
        client.from('evenements').select('*').order('date'),
      ])
      return {
        profil: verifier(profil),
        matieres: verifier(matieres).map((m: Donnees['matieres'][number]) => ({ ...m, coefficient: Number(m.coefficient) })),
        creneaux: verifier(creneaux).map((c: Donnees['creneaux'][number]) => ({ ...c, debut: heure(c.debut), fin: heure(c.fin) })),
        notes: verifier(notes).map((n: Donnees['notes'][number]) => ({
          ...n, valeur: Number(n.valeur), sur: Number(n.sur), coefficient: Number(n.coefficient),
        })),
        devoirs: verifier(devoirs),
        revisions: verifier(revisions),
        evenements: verifier(evenements),
      }
    },
    async basculerDevoir(id, fait) {
      verifier(await client.from('devoirs').update({ fait }).eq('id', id))
    },
    async ajouterDevoir(devoir) {
      return verifier(await client.from('devoirs').insert({ ...devoir, utilisateur_id: utilisateurId }).select().single())
    },
    async ajouterNote(note) {
      const n = verifier<Note>(await client.from('notes').insert({ ...note, utilisateur_id: utilisateurId }).select().single())
      return { ...n, valeur: Number(n.valeur), sur: Number(n.sur), coefficient: Number(n.coefficient) }
    },
  }
}
