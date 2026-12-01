# Rébus — front

Front React de [rebus-back](../rebus-back) : inscription et connexion par simple
nom d'utilisateur, génération de rébus à partir d'une phrase, historique des
phrases. Thème néon kitsch assumé. Projet de formation, pas de mise en production.

## Prérequis

- Node.js 24+ et npm

## Installation et lancement

Lancer d'abord le back (`uv run rebus serve` dans `../rebus-back`), puis :

```sh
npm install
npm run dev        # http://localhost:5173
```

Le front appelle l'API sur <http://127.0.0.1:8000> par défaut.

## Configuration

Copier `.env.example` en `.env.local`, puis redémarrer `npm run dev` :

- `VITE_API_URL` : adresse de l'API, si elle n'est pas sur `http://127.0.0.1:8000` ;
- `VITE_USE_MOCK=true` : travailler **sans le back**. Les comptes et l'historique
  sont alors gardés dans le `localStorage` du navigateur, et les « rébus » sont des
  images SVG factices (emojis tirés au hasard).

## Commandes

```sh
npm run dev       # serveur de dev
npm run build     # vérification des types + build de production (dist/)
npm run lint      # oxlint
npm run preview   # sert le build
```

## Organisation

```
src/
  api/            communication avec le back, seul endroit qui la connaît
    types.ts      contrat : DTO de l'API et interface RebusApi
    http.ts       implémentation réelle (fetch)
    mock.ts       implémentation factice en mémoire du navigateur
    errors.ts     message à afficher pour une erreur
    index.ts      choisit l'une ou l'autre selon VITE_USE_MOCK
  auth/           session (jeton en localStorage) et hook useAuth
  components/     écrans et décorations
```

Le bouton « Calmer les néons » (ou le réglage système « réduire les
animations ») coupe toutes les animations.
