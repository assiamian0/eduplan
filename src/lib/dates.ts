/** Date locale au format AAAA-MM-JJ, décalée de `jours`. */
export function jourIso(jours = 0, base = new Date()): string {
  const d = new Date(base)
  d.setDate(d.getDate() + jours)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const jj = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${jj}`
}

/** Jour de la semaine, 1 = lundi … 7 = dimanche. */
export function jourSemaine(d = new Date()): number {
  return d.getDay() === 0 ? 7 : d.getDay()
}

export function joursAvant(dateIso: string, aujourdHui = jourIso()): number {
  const ms = new Date(dateIso + 'T00:00').getTime() - new Date(aujourdHui + 'T00:00').getTime()
  return Math.round(ms / 86_400_000)
}

export function echeance(dateIso: string): string {
  const n = joursAvant(dateIso)
  if (n < 0) return n === -1 ? 'hier' : `il y a ${-n} jours`
  if (n === 0) return "aujourd'hui"
  if (n === 1) return 'demain'
  if (n < 7) return new Date(dateIso + 'T00:00').toLocaleDateString('fr-FR', { weekday: 'long' })
  return `dans ${n} jours`
}

export const NOMS_JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
