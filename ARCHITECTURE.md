# Architecture & décisions techniques

---

## 1. Choix de la librairie graphe : React Flow

### Décision
**React Flow** (`@xyflow/react`) est retenu comme librairie de graphe.

### Justification

| Critère | React Flow | Alternatives écartées |
|---------|-----------|----------------------|
| **Maturité** | v12, ~25k stars GitHub, production-ready | vis.js (vieillissant), Cytoscape.js (API non-React) |
| **TypeScript natif** | Types complets inclus | JointJS (typings partiels) |
| **Intégration React** | Composants React de premier ordre pour les noeuds | D3.js (impératif, friction avec React) |
| **Drag-and-drop** | Inclus nativement (noeuds déplaçables, connexion par poignées) | Dagre / ELK (layouts seulement) |
| **Noeuds personnalisables** | Composants React arbitraires dans les noeuds | Mermaid (rendu statique, non interactif) |
| **Licence** | MIT | — |
| **Arêtes conditionnelles** | `sourceHandle` permet plusieurs sorties par noeud | — |

React Flow est conçu exactement pour ce cas d'usage : éditeurs de graphes interactifs dans une SPA React, avec noeuds personnalisés.

---

## 2. Structure de données des noeuds et arêtes

Les données sont stockées **en JSON** dans la base SQLite, directement dans le format natif de React Flow. Cela évite toute transformation à la lecture/écriture.

### Format d'un noeud

```json
{
  "id": "node-1",
  "type": "wait",
  "position": { "x": 250, "y": 150 },
  "data": {
    "label": "Attendre 7 jours",
    "params": {
      "days": 7
    }
  }
}
```

### Format d'une arête

```json
{
  "id": "edge-1-2",
  "source": "node-1",
  "target": "node-2",
  "sourceHandle": "yes",
  "label": "Oui"
}
```

### Types de noeuds et leurs paramètres

| type | Paramètres dans `data.params` |
|------|-------------------------------|
| `start` | — |
| `send_email` | `subject: string`, `body: string` |
| `send_sms` | `body: string` |
| `send_whatsapp` | `body: string` |
| `send_postal` | `body: string` |
| `wait` | `days: number` |
| `condition` | `conditionKey: string` |
| `end` | — |

### Clés de condition (`conditionKey`)

| Clé | Libellé |
|-----|---------|
| `has_email` | L'email du patient est connu |
| `has_phone` | Le téléphone est connu |
| `has_whatsapp` | Le patient a WhatsApp |
| `email_bounced` | Le dernier email a rebondi |
| `email_opened` | Le dernier email a été ouvert |
| `sms_delivered` | Le dernier SMS a été délivré |

---

## 3. Schéma Prisma détaillé

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL") // "file:./dev.db"
}

generator client {
  provider = "prisma-client-js"
}

model Workflow {
  id        String    @id @default(uuid())
  name      String
  nodes     Json      // WorkflowNode[]
  edges     Json      // WorkflowEdge[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  patients  Patient[]
}

// Bonus : dossier patient
model Patient {
  id               String   @id @default(uuid())
  firstName        String
  lastName         String
  email            String?
  phone            String?
  hasWhatsApp      Boolean  @default(false)
  workflowId       String
  workflow         Workflow @relation(fields: [workflowId], references: [id])
  currentNodeId    String?
  completedNodeIds Json     @default("[]")
  createdAt        DateTime @default(now())
}
```

---

## 4. Flux de données

```
Utilisateur
    │
    ▼
[Canvas React Flow]  ←──────────────────────────────────┐
    │  onNodesChange / onEdgesChange                     │
    │                                                    │
    ▼                                                    │
[État local React]                                       │
    │  Clic "Sauvegarder"                                │
    │                                                    │
    ▼                                                    │
[fetch POST/PUT /workflows]                              │
    │                                                    │
    ▼                                                    │
[NestJS Controller]                                      │
    │  ValidationPipe (DTO)                              │
    ▼                                                    │
[WorkflowsService]                                       │
    │  prisma.workflow.create / update                   │
    ▼                                                    │
[SQLite via Prisma]                                      │
    │                                                    │
    │  GET /workflows/:id (rechargement)                 │
    ▼                                                    │
[NestJS → JSON] ────────────────────────────────────────┘
```

---

## 5. Considérations UX

### Palette de noeuds

La palette (panneau latéral gauche) liste tous les types de noeuds avec une icône et un libellé. L'ajout se fait par :
- **Drag-and-drop** : glisser depuis la palette vers le canvas (API `onDrop` de React Flow)
- ou **double-clic** sur le canvas (menu contextuel)

### Panneau de propriétés

S'ouvre à droite lors de la sélection d'un noeud. Affiche uniquement les champs pertinents selon le type. Se ferme lors de la désélection.

### Noeuds personnalisés React Flow

Chaque type de noeud possède son propre composant React (`CustomNode`) avec :
- Icône représentative du canal ou de l'action
- Couleur de fond différenciatrice par famille (envoi = bleu, attente = orange, condition = violet, etc.)
- Poignées de connexion positionnées selon le type (condition : 2 sorties, autres : 1)

### Mini-map et contrôles

React Flow fournit nativement `<MiniMap>`, `<Controls>` et `<Background>` — les activer pour une meilleure ergonomie sur les grands graphes.
