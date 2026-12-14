# SD Learn

Site d'apprentissage animé des structures de données, basé sur le cours de structures de données 2025/2026 : chaque algorithme s'exécute étape par étape, au rythme de l'étudiant, puis des QCM vérifient ce qui a été compris.

![SD Learn : les structures de données, étape par étape](src/app/opengraph-image.png)

## Contenu

| Partie | Ce qu'on y trouve |
| --- | --- |
| **Complexité** | Compter les opérations, notations O / Ω / Θ, meilleur et pire cas, courbes de croissance, course des algorithmes |
| **Pointeurs & tableaux** | Adresses, `&` et `*`, références, passage de paramètres (swap), `p + i`, `new` / `delete`, `int **T`, taille / capacité |
| **Tris** | Sélection, insertion, bulles, fusion (exemples exacts du cours), pseudo-code et C++ synchronisés, comparaison des 4 tris |
| **Listes & piles** | Listes chaînées, opérations et axiomes, piles LIFO, pile d'appels, implémentation chaînée |
| **Annales** | Devoirs des années précédentes : énoncés, corrigés, animations et « mode devoir » chronométré |
| **Quiz** | QCM par chapitre, questions générées, « remettre dans l'ordre », « que va afficher ce code ? », examen blanc, mes erreurs |

## Fonctionnalités

- Animations pas à pas avec lecture / pause, étape précédente / suivante, vitesses 0,25× / 0,5× / 1×, raccourcis clavier et mode « prédis l'étape ».
- Une couleur = un sens partout : cyan = élément courant, violet = pointeur, ambre = comparaison, rose = échange, vert = trié.
- Thème sombre (par défaut) et clair ; mobile d'abord, utilisable dès 360 px de large.
- Progression enregistrée dans le navigateur (`localStorage`) : leçons terminées, scores des QCM et des quiz.
- Un quiz, un examen blanc ou un mode devoir en cours reprend où l'étudiant s'était arrêté (dans le même onglet).
- Navigation : fil d'Ariane, « Leçon i sur n », plan de la page, menu mobile avec les leçons du chapitre, page 404 qui propose la bonne page.
- Accessibilité : contrastes ≥ 4,5:1, cibles tactiles ≥ 44 px, navigation au clavier, respect de « réduire les animations ».
- Aperçu de lien (Open Graph) et statistiques de visites avec Vercel Web Analytics.

## Démarrer

Node.js 22 ou plus.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run dev -- -H 0.0.0.0    # pour tester depuis un téléphone sur le même réseau
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production (toutes les pages sont statiques) |
| `npm start` | Lance le build de production |
| `npm run lint` | ESLint |
| `npm test` | Tests Vitest : états intermédiaires des algorithmes comparés aux diapositives, plan du site, quiz |

## Technologies

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, Motion, lucide-react, Vitest. Pas de backend : tout tourne dans le navigateur.

## Organisation du code

```
src/app/              pages (une par leçon), 404, pages d'erreur, image d'aperçu
src/components/       interface : lecteur d'animation, visualisations, quiz, annales
src/content/          contenu des leçons, QCM, annales, plan du site (sitemap.ts)
src/lib/algorithms/   tris → suites d'étapes (fonctions pures)
src/lib/scenarios/    pointeurs, tableaux, listes, piles, complexité → suites d'étapes
src/lib/quiz/         banque de questions, questions générées, sessions
tests/                tests Vitest
scripts/og/           source et rendu de l'image d'aperçu de lien
cours/                supports du cours (PDF), source de vérité du contenu
```

Les algorithmes ne vivent jamais dans les composants : chaque algorithme est une fonction pure qui renvoie la liste de ses étapes, et les composants ne font que les afficher. Les conventions détaillées (couleurs, règles des leçons, notes de chaque phase) sont dans `CLAUDE.md`.

## Ajouter du contenu

- **Une question de quiz** : l'ajouter dans `src/content/quiz/<chapitre>.ts` avec un `id` unique. Le code d'une question « que va afficher ce code ? » doit être compilé avec g++ et donner la réponse indiquée.
- **Un devoir ou un examen** : un fichier dans `src/content/annales/` (déclaré dans `index.ts`) et un dossier `src/app/annales/<slug>/page.tsx` qui affiche `<AnnalePage a={annale(slug)} />`.
- **Une nouvelle page** : elle doit figurer dans le plan du site (`src/content/sitemap.ts`) ; un test échoue sinon.

## Aperçu de lien

L'image `src/app/opengraph-image.png` (1200 × 630) s'affiche quand un lien du site est partagé (WhatsApp, Discord, X…). Pour la modifier : éditer `scripts/og/og.html`, puis lancer

```bash
node scripts/og/render.mjs
```

(Chrome headless dessine la page, `photocraft-cli` écrit le PNG s'il est installé.)

## Déploiement

Le site est déployé sur Vercel : chaque push sur `main` lance un déploiement. L'adresse de l'image d'aperçu est construite automatiquement à partir de l'URL de production Vercel. Pour compter les visites, activer **Analytics** dans le projet Vercel.

## Auteur

Mohamed Elmoustapha Mohamedhen
