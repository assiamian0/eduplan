import { useState } from 'react'

type Devoir = { id: number; matiere: string; titre: string; pour: string; fait: boolean }

const devoirsDemo: Devoir[] = [
  { id: 1, matiere: 'Français', titre: 'Lecture chapitre 3', pour: 'demain', fait: true },
  { id: 2, matiere: 'Maths', titre: 'Exercice 12 p. 84', pour: 'jeudi', fait: false },
  { id: 3, matiere: 'SVT', titre: 'Exposé sur les volcans', pour: 'lundi', fait: false },
]

export default function App() {
  const [devoirs, setDevoirs] = useState(devoirsDemo)
  const faits = devoirs.filter((d) => d.fait).length
  const progression = Math.round((faits / devoirs.length) * 100)

  const basculer = (id: number) =>
    setDevoirs((ds) => ds.map((d) => (d.id === id ? { ...d, fait: !d.fait } : d)))

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-10 border-b-[1.5px] border-encre pb-4">
        <p className="text-sm uppercase tracking-widest text-crayon">Aujourd'hui</p>
        <h1 className="text-5xl font-semibold">EduPlan</h1>
      </header>

      <section className="rounded-2xl border border-trait bg-feuille p-6">
        <h2 className="mb-4 text-2xl font-semibold">
          Il te reste {devoirs.length - faits} devoir{devoirs.length - faits > 1 ? 's' : ''}
        </h2>
        <ul className="flex flex-col gap-3">
          {devoirs.map((d) => (
            <li key={d.id}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={d.fait}
                  onChange={() => basculer(d.id)}
                  className="size-5 accent-sapin"
                />
                <span className="barre-stylo" data-fait={d.fait}>
                  {d.matiere} · {d.titre}
                </span>
                <span className="ml-auto text-sm text-sapin">{d.pour}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-6 h-2 rounded bg-piste" aria-hidden="true">
          <div
            className="h-2 rounded bg-sapin transition-[width] duration-300 ease-doux"
            style={{ width: `${progression}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-crayon">
          Semaine : {faits} sur {devoirs.length} faits
        </p>
      </section>
    </main>
  )
}
