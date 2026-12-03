# Relais IT

La base de connaissances partagée des informaticiens des postes comptables : guides, solutions, codes d'erreur et liens utiles.

**Site :** https://nihilist91.github.io/Prob_Solutions/

Site 100 % statique ([Astro](https://astro.build) + [Starlight](https://starlight.astro.build)), hébergé gratuitement sur GitHub Pages : pas de serveur, pas de base de données, rien qui s'endort.

## Ce qu'il y a dedans

- **Recherche instantanée** par message ou code d'erreur (accueil + <kbd>Ctrl K</kbd> partout).
- **Codes d'erreur** : index généré automatiquement à partir des guides.
- **Diagnostic express** : quelques questions qui mènent au bon guide (`src/data/diagnostics.ts`).
- **Liens utiles** : toutes les applications du poste (`src/data/liens.ts`).
- **Proposer une solution** : un formulaire GitHub ; une fois relu, il devient un guide publié automatiquement.

## Publier une proposition (mainteneur)

1. Un collègue remplit [Proposer une solution](https://github.com/nihilist91/Prob_Solutions/issues/new?template=solution.yml).
2. Relisez la fiche (pas de mot de passe, d'IP interne, de donnée sensible). Corrigez-la si besoin.
3. Ajoutez le label **`publier`** : le guide est créé dans la bonne catégorie, le site se redéploie et la fiche est fermée avec le lien.

## Ajouter un guide à la main

Créez `src/content/docs/guides/<catégorie>/<nom>.md` (modèle : [Écrire un guide](src/content/docs/aide/ecrire-un-guide.md)). Les catégories sont dans `src/data/categories.json` ; une catégorie apparaît dans le menu dès qu'elle contient un guide.

## En local

```bash
npm install
npm run dev      # http://localhost:4321/Prob_Solutions/
npm run build    # site dans dist/
```

## Mise en ligne (une seule fois)

1. **Settings → Pages → Build and deployment → Source : GitHub Actions.**
2. **Settings → Actions → General → Workflow permissions : Read and write.**
3. Créez le label `publier` (onglet Issues → Labels).

Si le dépôt est renommé, changez `BASE` dans `astro.config.mjs`.
