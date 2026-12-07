import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import type { Session } from '@supabase/supabase-js'
import { Cadre } from './composants/Cadre'
import { FournisseurDonnees } from './donnees/contexte'
import { depotDemo } from './donnees/demo'
import { depotSupabase, supabase } from './donnees/supabase'
import type { Depot } from './donnees/types'
import Aujourdhui from './pages/Aujourdhui'
import Connexion from './pages/Connexion'
import Devoirs from './pages/Devoirs'
import EmploiDuTemps from './pages/EmploiDuTemps'
import Notes from './pages/Notes'

function Application({ depot, modeDemo, onDeconnexion }: { depot: Depot; modeDemo: boolean; onDeconnexion?: () => void }) {
  return (
    <FournisseurDonnees depot={depot}>
      <BrowserRouter>
        <Routes>
          <Route element={<Cadre modeDemo={modeDemo} onDeconnexion={onDeconnexion} />}>
            <Route index element={<Aujourdhui />} />
            <Route path="emploi-du-temps" element={<EmploiDuTemps />} />
            <Route path="notes" element={<Notes />} />
            <Route path="devoirs" element={<Devoirs />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FournisseurDonnees>
  )
}

function AvecSupabase() {
  const client = supabase!
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    client.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = client.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [client])

  const userId = session?.user.id
  const depot = useMemo(() => (userId ? depotSupabase(client, userId) : null), [client, userId])

  if (session === undefined) return null
  if (!depot) return <Connexion client={client} />
  return <Application key={userId} depot={depot} modeDemo={false} onDeconnexion={() => client.auth.signOut()} />
}

export default function App() {
  const demo = useMemo(() => depotDemo(), [])
  return supabase ? <AvecSupabase /> : <Application depot={demo} modeDemo />
}
