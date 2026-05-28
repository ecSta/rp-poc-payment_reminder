# Payment Reminder POC

Éditeur visuel de workflows de relance patient pour laboratoires d'anatomopathologie.

## Contexte métier

Les laboratoires d'anatomopathologie (analyse de biopsies) doivent régulièrement relancer les patients qui n'ont pas réglé tout ou partie de leur examen. Aujourd'hui ces relances sont manuelles, irrégulières, et chaque laboratoire applique ses propres règles. Ce projet offre aux chefs de laboratoire un éditeur visuel pour composer leur propre séquence de relance multi-canal.

## Objectif du POC

Construire une mini-application web permettant à un chef de laboratoire de :

- Dessiner visuellement un workflow de relance sous forme de graphe à noeuds
- Sauvegarder ce workflow dans une base de données via un backend dédié
- Recharger un workflow existant pour le modifier

> **Périmètre limité** : aucun envoi réel, pas de configuration de providers, pas d'authentification, pas de gestion d'utilisateurs.

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React + TypeScript + React Flow |
| Backend | NestJS + Prisma ORM |
| Base de données | SQLite |
| Style | Libre |

## Structure du monorepo

```
/
├── frontend/          # Application React
├── backend/           # API NestJS
├── README.md
├── SPECS_FONCTIONNELLES.md
├── SPECS_TECHNIQUES.md
├── USER_WORKFLOW.md
├── ARCHITECTURE.md
└── SEED_DATA.md
```

## Démarrage rapide

> Ces commandes seront complétées lors du scaffolding des projets.

```bash
# Backend
cd backend
npm install
npx prisma migrate dev
npm run start:dev

# Frontend
cd frontend
npm install
npm run dev
```

## Documentation

- [Spécifications fonctionnelles](SPECS_FONCTIONNELLES.md)
- [Spécifications techniques](SPECS_TECHNIQUES.md)
- [Workflow utilisateur](USER_WORKFLOW.md)
- [Architecture & décisions](ARCHITECTURE.md)
- [Données de seed / exemples](SEED_DATA.md)

## Bonus (optionnel)

Vue « dossier patient fictif » affichant la progression d'un patient dans un workflow : étapes franchies, étape courante, étapes à venir. Voir [SEED_DATA.md](SEED_DATA.md) pour les patients et workflows d'exemple.
