-- EduPlan : schéma initial du MVP
-- Chaque élève ne voit et ne modifie que ses propres données (Row Level Security).

create type public.niveau_scolaire as enum ('seconde', 'premiere', 'terminale');
create type public.type_semaine as enum ('toutes', 'A', 'B');
create type public.type_evaluation as enum ('devoir', 'controle', 'oral', 'tp', 'examen');
create type public.statut_revision as enum ('planifiee', 'en_cours', 'faite');
create type public.type_evenement as enum ('examen', 'perso', 'sortie');

-- Profil lié au compte de connexion Supabase
create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  prenom text not null,
  nom text,
  niveau public.niveau_scolaire not null default 'seconde',
  filiere text,
  etablissement text,
  cree_le timestamptz not null default now()
);

create table public.matieres (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils (id) on delete cascade,
  nom text not null,
  couleur text not null default 'sauge',
  coefficient numeric(4, 2) not null default 1 check (coefficient > 0),
  professeur text
);

create table public.creneaux (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils (id) on delete cascade,
  matiere_id uuid not null references public.matieres (id) on delete cascade,
  jour smallint not null check (jour between 1 and 6), -- 1 = lundi
  debut time not null,
  fin time not null,
  salle text,
  semaine public.type_semaine not null default 'toutes',
  check (fin > debut)
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils (id) on delete cascade,
  matiere_id uuid not null references public.matieres (id) on delete cascade,
  valeur numeric(5, 2) not null check (valeur >= 0),
  sur numeric(5, 2) not null default 20 check (sur > 0),
  coefficient numeric(4, 2) not null default 1 check (coefficient > 0),
  type public.type_evaluation not null default 'controle',
  intitule text,
  date date not null default current_date,
  periode smallint not null default 1 check (periode between 1 and 3), -- trimestre ou semestre
  check (valeur <= sur)
);

create table public.devoirs (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils (id) on delete cascade,
  matiere_id uuid references public.matieres (id) on delete set null,
  titre text not null,
  pour date not null,
  fait boolean not null default false,
  cree_le timestamptz not null default now()
);

create table public.sessions_revision (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils (id) on delete cascade,
  matiere_id uuid references public.matieres (id) on delete set null,
  debut timestamptz not null,
  duree_min smallint not null default 25 check (duree_min > 0),
  objectif text,
  statut public.statut_revision not null default 'planifiee'
);

create table public.evenements (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils (id) on delete cascade,
  titre text not null,
  date date not null,
  type public.type_evenement not null default 'perso'
);

create index on public.matieres (utilisateur_id);
create index on public.creneaux (utilisateur_id);
create index on public.notes (utilisateur_id, matiere_id);
create index on public.devoirs (utilisateur_id, pour);
create index on public.sessions_revision (utilisateur_id, debut);
create index on public.evenements (utilisateur_id, date);

-- Sécurité : chaque ligne appartient à un élève
alter table public.profils enable row level security;
create policy "profil personnel" on public.profils
  for all using (id = auth.uid()) with check (id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['matieres', 'creneaux', 'notes', 'devoirs', 'sessions_revision', 'evenements']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "données personnelles" on public.%I for all using (utilisateur_id = auth.uid()) with check (utilisateur_id = auth.uid())',
      t
    );
  end loop;
end $$;

-- Crée le profil automatiquement à l'inscription
create function public.creer_profil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profils (id, prenom)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'prenom', 'Élève'));
  return new;
end;
$$;

create trigger a_l_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();
