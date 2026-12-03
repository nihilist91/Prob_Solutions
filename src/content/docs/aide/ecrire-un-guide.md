---
title: Écrire un guide
description: Le modèle d'un guide Relais IT et les champs disponibles.
sidebar:
  order: 2
---

Un bon guide se lit en 30 secondes : la solution d'abord, les détails ensuite.

## Le modèle

````md
---
title: Le titre, tel que le problème apparaît à l'écran
description: Une phrase qui résume le problème et la solution.
codes: [CODE_ERREUR]        # facultatif : codes affichés à l'écran
duree: 5 min                # facultatif
niveau: facile              # facile | moyen | avancé
concerne: [Firefox, GID]    # facultatif : logiciels ou applications
auteur: votre-pseudo        # facultatif
ville: votre ville          # facultatif
---

Une ou deux phrases : la cause et la solution.

## Symptôme
Ce qu'on voit à l'écran.

## Cause
Pourquoi ça arrive.

## Solution
1. Première étape.
2. Deuxième étape.

## Vérification
Comment être sûr que c'est réglé.
````

## Où placer le fichier

Dans le dossier de sa catégorie : `src/content/docs/guides/<catégorie>/nom-du-guide.md`.

| Catégorie | Dossier |
| --- | --- |
| Navigateurs & certificats | `navigateurs-certificats` |
| Java & applets | `java` |
| Applications métier | `applications` |
| Réseau & connexion | `reseau` |
| Imprimantes & scanners | `impression` |
| Postes de travail | `postes` |

Une nouvelle catégorie apparaît dans le menu dès qu'elle contient un guide.

## Les codes d'erreur

Tout code listé dans `codes` apparaît sur la page [Codes d'erreur](../../codes/) et dans la recherche par code de l'accueil. Écrivez-le exactement comme à l'écran.
