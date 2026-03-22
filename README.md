# Assistant Frais Reels

Application web Angular + Node.js pour aider un salarie a estimer et preparer sa declaration de frais reels sur revenus.

## Presentation

Assistant Frais Reels est une application simple, claire et orientee usage qui permet de :

- saisir les principaux frais professionnels sur une annee fiscale ;
- estimer le montant deductible au titre des frais reels ;
- comparer ce montant avec la deduction forfaitaire de `10 %` ;
- visualiser une synthese par categorie ;
- preparer les justificatifs a conserver pour la declaration.

L'objectif du projet est d'offrir une base serieuse pour un produit d'aide declarative, avec une interface moderne, un calcul centralise cote backend et une structure de code maintenable.

## Fonctionnalites

- formulaire complet de saisie annuelle ;
- gestion des frais de transport avec bareme kilometrique ;
- prise en compte des peages, parkings et interets d'emprunt ;
- gestion des repas, du teletravail, du materiel, de la formation, du telephone et des autres frais ;
- comparaison avec la deduction forfaitaire de `10 %` ;
- recommandations et rappels de declaration ;
- sauvegarde automatique du brouillon en local ;
- mode developpement Angular + API Node ;
- mode production avec backend Node servant le build Angular.

## Cibles

Ce projet peut servir de base pour :

- un prototype produit a destination de particuliers ;
- une demonstration commerciale pour cabinet, consultant ou legaltech ;
- un MVP a enrichir avec authentification, export PDF, multi-profils ou historique ;
- une base technique pour un outil fiscal plus large.

## Stack technique

- frontend : Angular CLI 21
- backend : Node.js natif avec serveur HTTP
- tests backend : `node:test`
- tests frontend : Angular test runner / Vitest
- CI : GitHub Actions

## Architecture

- `angular-app/` : frontend Angular
- `backend/` : API, logique de calcul et serveur de production
- `.github/workflows/ci.yml` : pipeline de verification continue

Organisation backend :

- [tax-calculator.js](./backend/tax-calculator.js) contient les regles et calculs fiscaux
- [create-server.js](./backend/create-server.js) contient la creation du serveur HTTP
- [server.js](./backend/server.js) demarre l'application

Organisation frontend :

- `src/app/shared/` : modeles partages
- `src/app/core/services/` : services Angular
- `src/app/features/tax-helper/` : fonctionnalite principale

## Installation

Prerequis :

- Node.js `>= 22`
- npm `>= 10`

Installer les dependances du frontend :

```powershell
cd angular-app
npm install
cd ..
```

## Lancement en developpement

Terminal 1 :

```powershell
npm run start:backend
```

Terminal 2 :

```powershell
npm run start:frontend
```

Acces local :

- frontend : `http://127.0.0.1:4200`
- backend : `http://127.0.0.1:3000`
- test API : `http://127.0.0.1:3000/hello`

Le serveur Angular de developpement proxifie les appels `/api` et `/hello` vers le backend.

## Build et lancement production

Construire le frontend :

```powershell
npm run build
```

Lancer ensuite le backend :

```powershell
npm start
```

Le backend sert alors le build Angular genere dans `angular-app/dist/angular-app/browser`.

## Scripts disponibles

- `npm run start:frontend` : demarre le frontend Angular
- `npm run start:backend` : demarre l'API Node en developpement
- `npm run build` : build du frontend
- `npm run build:frontend` : build Angular
- `npm run test:backend` : execute les tests backend
- `npm run test:frontend` : execute les tests frontend
- `npm test` : execute toute la suite

## Qualite et verification

Le projet inclut :

- une separation frontend/backend plus nette ;
- des tests backend sur le calcul et les endpoints ;
- des tests frontend Angular ;
- une CI GitHub Actions pour build et tests ;
- une structure suffisamment propre pour continuer le produit.

## Sources fiscales

Le calcul actuel s'appuie sur des references officielles pour les revenus 2025 :

- Simulateur bareme kilometrique impots.gouv.fr : https://www.impots.gouv.fr/simulateur-bareme-kilometrique
- Aide du simulateur IR 2026 pour les revenus 2025 : https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2026/aides/frais.htm

## Limites actuelles

- seules les regles 2025 sont prises en charge ;
- l'application est une aide a la saisie, pas un conseil fiscal ou juridique ;
- certains cas particuliers ne sont pas encore modelises ;
- il n'y a pas encore d'authentification, d'espace utilisateur, d'export PDF ni d'historique multi-dossiers.

## Evolutions possibles

- prise en charge de plusieurs annees fiscales ;
- export PDF du recapitulatif ;
- ajout d'une page d'accueil marketing ;
- authentification et sauvegarde en base de donnees ;
- historique des declarations ;
- edition plus fine des justificatifs ;
- deploiement cloud avec URL publique.

## Pour un futur client

Ce depot presente :

- une base produit exploitable ;
- un socle frontend moderne ;
- une API simple et comprehensible ;
- une logique de calcul testee ;
- une structure qui peut etre reprise pour un MVP ou une V1.

## Licence

MIT. Voir [LICENSE](./LICENSE).
