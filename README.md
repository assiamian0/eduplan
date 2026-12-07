# EduPlan

Organise ton succès scolaire. Application web pour aider les élèves à gérer leur emploi du temps, leurs notes, leurs devoirs et leurs révisions.

## Démarrer

### Mode démo (le plus simple)

```bash
npm install
npm run dev
```

Ouvre http://localhost:5173. L'application tourne avec des données d'essai en mémoire : rien n'est enregistré et un rechargement remet tout à zéro.

### Avec le backend Supabase en local

Il faut [Docker Desktop](https://www.docker.com/products/docker-desktop/) lancé.

```bash
npx supabase start          # démarre la base, l'API et la connexion en local
cp .env.example .env        # puis colle la clé "anon" (ou "publishable") affichée par la commande précédente
npm run dev
```

Connecte-toi avec le compte de démo : `eleve@demo.eduplan` / `eduplan-demo`.

- `npx supabase db reset` remet la base à zéro avec les données d'essai (`supabase/seed.sql`).
- Studio, l'interface pour voir les tables : http://127.0.0.1:54323
- `npx supabase stop` arrête tout.

## Organisation du code

- `src/pages/` : les écrans (Aujourd'hui, Emploi du temps, Notes, Devoirs, Connexion)
- `src/composants/` : les morceaux réutilisés (cartes, liste de devoirs, navigation)
- `src/donnees/` : l'accès aux données, en mode démo (`demo.ts`) ou Supabase (`supabase.ts`)
- `src/lib/` : les calculs (moyennes, simulateur de note, dates)
- `supabase/migrations/` : le schéma de la base (tables et règles de sécurité)
- `supabase/seed.sql` : les données d'essai

## Branches

- `main` : la version stable.
- `develop` : le travail en cours, testé en local. Les PR partent de branches `feature/...` vers `develop`.

## Stack

- React + TypeScript (Vite)
- Tailwind CSS v4, avec les couleurs et typographies d'EduPlan dans `src/index.css`
- Supabase : base PostgreSQL, connexion et règles de sécurité par élève
- React Router pour la navigation
- À venir : hébergement Vercel, intégration continue (CI/CD)

## Principes de design

- Palette « carnet » sobre : papier, encre, une seule couleur d'accent (vert sapin).
- Titres en Fraunces, texte en Atkinson Hyperlegible.
- Animations courtes (moins de 300 ms) et utiles, désactivées si l'élève préfère réduire les mouvements.
