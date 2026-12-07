import { useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'

export default function Connexion({ client }: { client: SupabaseClient }) {
  const [email, setEmail] = useState('eleve@demo.eduplan')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)

  const soumettre = async (e: FormEvent) => {
    e.preventDefault()
    setErreur(null)
    const { error } = await client.auth.signInWithPassword({ email, password: motDePasse })
    if (error) setErreur('Email ou mot de passe incorrect.')
  }
  const champ = 'min-h-11 rounded-lg border border-trait bg-papier px-3'

  return (
    <main className="entree mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <img src="/favicon.svg" alt="" className="mb-4 size-12" />
      <h1 className="reveler text-4xl font-semibold">EduPlan</h1>
      <p className="mb-8 italic text-sapin" style={{ fontFamily: 'var(--font-titre)' }}>Organise ton succès scolaire</p>
      <form onSubmit={soumettre} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input type="email" required autoComplete="email" className={champ} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Mot de passe
          <input type="password" required autoComplete="current-password" className={champ} value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
        </label>
        {erreur && <p className="text-sm text-terracotta-fonce" role="alert">{erreur}</p>}
        <button type="submit" className="pulse min-h-11 rounded-lg bg-sapin font-bold text-papier">Se connecter</button>
      </form>
    </main>
  )
}
