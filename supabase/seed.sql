-- Données d'essai pour le développement local (supabase db reset)
-- Compte de démo : eleve@demo.eduplan / eduplan-demo

do $$
declare
  u uuid := '00000000-0000-4000-8000-000000000001';
  maths uuid := gen_random_uuid();
  francais uuid := gen_random_uuid();
  anglais uuid := gen_random_uuid();
  histoire uuid := gen_random_uuid();
  svt uuid := gen_random_uuid();
  physique uuid := gen_random_uuid();
  lundi date := date_trunc('week', current_date)::date;
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values (
    '00000000-0000-0000-0000-000000000000', u, 'authenticated', 'authenticated',
    'eleve@demo.eduplan', extensions.crypt('eduplan-demo', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{"prenom":"Inès"}', now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
  values (gen_random_uuid(), u, u::text, jsonb_build_object('sub', u::text, 'email', 'eleve@demo.eduplan'), 'email', now(), now(), now());

  update public.profils
  set nom = 'Martin', niveau = 'premiere', filiere = 'Générale', etablissement = 'Lycée Victor Hugo'
  where id = u;

  insert into public.matieres (id, utilisateur_id, nom, couleur, coefficient, professeur) values
    (maths, u, 'Maths', 'sauge', 4, 'M. Durand'),
    (francais, u, 'Français', 'sable', 4, 'Mme Leroy'),
    (anglais, u, 'Anglais', 'bleu-gris', 3, 'Mme Smith'),
    (histoire, u, 'Histoire-Géo', 'terracotta', 3, 'M. Bernard'),
    (svt, u, 'SVT', 'lilas', 2, 'Mme Petit'),
    (physique, u, 'Physique-Chimie', 'sauge', 3, 'M. Moreau');

  insert into public.creneaux (utilisateur_id, matiere_id, jour, debut, fin, salle, semaine) values
    (u, maths, 1, '08:00', '10:00', 'B12', 'toutes'),
    (u, francais, 1, '10:15', '12:15', 'A04', 'toutes'),
    (u, anglais, 1, '14:00', '15:00', 'A03', 'toutes'),
    (u, histoire, 2, '08:00', '10:00', 'C21', 'toutes'),
    (u, physique, 2, '10:15', '12:15', 'Labo 2', 'toutes'),
    (u, svt, 2, '14:00', '16:00', 'Labo 1', 'A'),
    (u, maths, 3, '08:00', '10:00', 'B12', 'toutes'),
    (u, anglais, 3, '10:15', '11:15', 'A03', 'toutes'),
    (u, francais, 4, '08:00', '10:00', 'A04', 'toutes'),
    (u, histoire, 4, '10:15', '11:15', 'C21', 'toutes'),
    (u, physique, 4, '14:00', '16:00', 'Labo 2', 'B'),
    (u, maths, 5, '08:00', '09:00', 'B12', 'toutes'),
    (u, svt, 5, '09:00', '10:00', 'Labo 1', 'toutes'),
    (u, francais, 5, '10:15', '12:15', 'A04', 'toutes');

  insert into public.notes (utilisateur_id, matiere_id, valeur, coefficient, type, intitule, date, periode) values
    (u, maths, 12, 2, 'controle', 'Fonctions', current_date - 40, 1),
    (u, maths, 15.5, 1, 'devoir', 'DM suites', current_date - 25, 1),
    (u, maths, 9, 2, 'controle', 'Dérivation', current_date - 10, 1),
    (u, francais, 14, 2, 'controle', 'Commentaire', current_date - 35, 1),
    (u, francais, 16, 1, 'oral', 'Exposé', current_date - 15, 1),
    (u, anglais, 17, 1, 'oral', 'Présentation', current_date - 30, 1),
    (u, anglais, 13.5, 2, 'controle', 'Compréhension', current_date - 8, 1),
    (u, histoire, 11, 2, 'controle', 'Révolution', current_date - 28, 1),
    (u, histoire, 13, 1, 'devoir', 'Croquis', current_date - 12, 1),
    (u, svt, 15, 1, 'tp', 'Microscope', current_date - 20, 1),
    (u, physique, 8.5, 2, 'controle', 'Mécanique', current_date - 18, 1),
    (u, physique, 12, 1, 'tp', 'Titrage', current_date - 5, 1);

  insert into public.devoirs (utilisateur_id, matiere_id, titre, pour, fait) values
    (u, francais, 'Lire le chapitre 3', current_date + 1, true),
    (u, maths, 'Exercice 12 p. 84', current_date + 2, false),
    (u, physique, 'Compte rendu de TP', current_date + 3, false),
    (u, svt, 'Exposé sur les volcans', current_date + 6, false),
    (u, anglais, 'Vocabulaire unité 5', current_date + 1, false),
    (u, histoire, 'Fiche de révision chapitre 2', current_date - 1, true);

  insert into public.sessions_revision (utilisateur_id, matiere_id, debut, duree_min, objectif, statut) values
    (u, maths, current_date + time '17:30', 25, 'Revoir la dérivation', 'planifiee'),
    (u, physique, current_date + 1 + time '18:00', 50, 'Exercices de mécanique', 'planifiee'),
    (u, histoire, current_date - 1 + time '17:00', 25, 'Dates clés', 'faite');

  insert into public.evenements (utilisateur_id, titre, date, type) values
    (u, 'Bac blanc de maths', current_date + 12, 'examen'),
    (u, 'Contrôle de physique', current_date + 5, 'examen'),
    (u, 'Sortie au musée', lundi + 9, 'sortie');
end $$;
