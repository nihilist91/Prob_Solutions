# Relais IT

La base de connaissances privée des informaticiens des postes comptables : guides pas à pas, outils et programmes à télécharger, codes d'erreur, diagnostic express et liens utiles.

**Site :** https://nihilist91.github.io/Prob_Solutions/ (connexion obligatoire)

- **Interface :** React + Vite + Tailwind, hébergée gratuitement sur GitHub Pages.
- **Données :** Supabase (base Postgres, stockage de fichiers privé, connexion). Le code est public, le contenu ne l'est pas : rien n'est lisible sans se connecter.

## Droits

| | Lire / télécharger | Ajouter / modifier | Supprimer |
| --- | --- | --- | --- |
| Visiteur non connecté | non | non | non |
| Compte partagé (membre) | oui | oui | non |
| Admin | oui | oui | oui |

Chacun indique son pseudo et sa ville à la première connexion ; ils signent les guides et les fichiers.

## Gérer les comptes (tableau de bord Supabase)

- **Créer le compte partagé :** Authentication → Users → Add user → Create new user (cocher *Auto Confirm User*).
- **Bloquer les inscriptions publiques :** Authentication → Sign In / Providers → décocher *Allow new users to sign up*.
- **Passer un compte en admin :** SQL Editor →
  ```sql
  update public.profiles set role = 'admin'
  where id = (select id from auth.users where email = 'votre@email');
  ```
- **Changer le mot de passe partagé** (si quelqu'un quitte l'équipe) : Users → le compte → Reset password / Update user.

## Limites du plan gratuit

- Fichiers de **50 Mo** maximum chacun (au-delà : option « Lien externe »), **1 Go** de stockage au total.
- Le projet se met en pause après 7 jours sans activité : le workflow `keepalive.yml` l'appelle chaque jour pour l'éviter.

## En local

```bash
npm install
npm run dev       # http://localhost:5173/Prob_Solutions/
npm run build
```
