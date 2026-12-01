# Rébus — front

Front React (Vite, TypeScript) de l'API `../rebus-back` : comptes par nom seul (sans mot de passe), génération de rébus, historique des phrases. Thème néon kitsch volontaire. Projet de formation, aucune mise en production.

- Contrat de l'API : `../rebus-back/README.md` et `../rebus-back/src/rebus/api.py`
- Utilisation et configuration : `README.md`

## Commandes

- Dev : `npm run dev`
- Build (inclut la vérification des types) : `npm run build`
- Lint : `npm run lint`

## Conventions

- Code en anglais (identifiants), textes de l'UI et commits en français.
- Toute communication avec le back passe par `src/api` : les composants n'appellent jamais `fetch`, ils utilisent `api` (interface `RebusApi`). Le mock (`mock.ts`) et le client HTTP (`http.ts`) implémentent le même contrat ; tout changement d'API se fait dans `types.ts` et les deux implémentations.
- Par défaut le front appelle le vrai back ; `VITE_USE_MOCK=true` active le mock, qui reproduit les erreurs du back (401, 409, 422) avec les mêmes messages.
- Les erreurs de validation de FastAPI/Pydantic arrivent en anglais : `http.ts` les traduit en français à partir de leur `type`.
- Animations : clignotements sous 3 flashs/seconde, et tout est coupé par `html.calm` (bouton ou `prefers-reduced-motion`).
- Toute nouvelle dépendance est un choix à soumettre.
