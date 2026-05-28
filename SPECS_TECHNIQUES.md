# Spécifications techniques

## 1. Architecture générale

Monorepo public organisé en deux packages indépendants :

```
/
├── frontend/    # SPA React
└── backend/     # API REST NestJS
```

Pas de communication en temps réel (WebSocket) requise pour le POC.

---

## 2. Frontend

### 2.1 Contraintes imposées

- **React** (dernière version stable)
- **TypeScript** (strict mode recommandé)

### 2.2 Librairie de graphe

**React Flow** (`@xyflow/react`) — voir [ARCHITECTURE.md](ARCHITECTURE.md) pour la justification complète.

### 2.3 Structure des dossiers suggérée

```
frontend/
├── src/
│   ├── components/
│   │   ├── nodes/          # Composants de noeuds personnalisés
│   │   ├── edges/          # Composants d'arêtes personnalisées
│   │   ├── panels/         # Palette + panneau de propriétés
│   │   └── WorkflowList/   # Liste des workflows sauvegardés
│   ├── hooks/              # Logique React Flow, appels API
│   ├── api/                # Fonctions fetch vers le backend
│   ├── types/              # Types TypeScript partagés
│   └── App.tsx
├── package.json
└── vite.config.ts          # ou autre bundler au choix
```

### 2.4 Exigences UX

- Interface soignée, claire, utilisable
- Palette de noeuds accessible (drag-and-drop ou clic pour ajouter)
- Panneau de propriétés contextuel (s'ouvre au clic sur un noeud)
- Feedback visuel sur la sauvegarde (loading, succès, erreur)
- Responsive minimal (desktop-first acceptable pour un POC)

---

## 3. Backend

### 3.1 Contraintes imposées

- **NestJS** (dernière version stable)
- **Prisma** comme ORM
- **SQLite** comme base de données (fichier `dev.db` local)
- **Pas d'authentification**

### 3.2 Structure des dossiers suggérée

```
backend/
├── src/
│   ├── workflows/
│   │   ├── workflows.controller.ts
│   │   ├── workflows.service.ts
│   │   ├── workflows.module.ts
│   │   └── dto/
│   │       ├── create-workflow.dto.ts
│   │       └── update-workflow.dto.ts
│   ├── prisma/
│   │   └── prisma.service.ts
│   └── main.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts             # Seed John Doe, Jane Doe, workflows exemples
├── package.json
└── nest-cli.json
```

### 3.3 API REST

| Méthode | Route | Description |
|---------|-------|-------------|
| `GET` | `/workflows` | Lister tous les workflows (id, name, updatedAt) |
| `POST` | `/workflows` | Créer un nouveau workflow |
| `GET` | `/workflows/:id` | Charger un workflow complet (noeuds + arêtes) |
| `PUT` | `/workflows/:id` | Mettre à jour un workflow existant |
| `DELETE` | `/workflows/:id` | Supprimer un workflow *(optionnel)* |

**Format de réponse unifié** :

```json
{
  "id": "uuid",
  "name": "Workflow standard 30j",
  "nodes": [ /* tableau de noeuds */ ],
  "edges": [ /* tableau d'arêtes */ ],
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

### 3.4 Schéma Prisma

```prisma
model Workflow {
  id        String   @id @default(uuid())
  name      String
  nodes     Json     // NodeData[]
  edges     Json     // EdgeData[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Bonus : vue dossier patient
model Patient {
  id               String   @id @default(uuid())
  firstName        String
  lastName         String
  email            String?
  phone            String?
  hasWhatsApp      Boolean  @default(false)
  workflowId       String
  workflow         Workflow @relation(fields: [workflowId], references: [id])
  currentNodeId    String?  // noeud actif dans le workflow
  completedNodeIds Json     @default("[]") // String[]
  createdAt        DateTime @default(now())
}
```

> Les noeuds et arêtes sont stockés en JSON dans la colonne correspondante du Workflow, conformément au format natif de React Flow.

### 3.5 Types TypeScript partagés (à dupliquer ou extraire dans un package commun)

```typescript
type NodeType =
  | 'start'
  | 'send_email'
  | 'send_sms'
  | 'send_whatsapp'
  | 'send_postal'
  | 'wait'
  | 'condition'
  | 'end';

interface NodeData {
  label: string;
  type: NodeType;
  params?: {
    days?: number;
    subject?: string;
    body?: string;
    conditionKey?: string; // 'has_email' | 'email_bounced' | ...
  };
}

interface WorkflowNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: NodeData;
}

interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string; // 'yes' | 'no' pour les conditions
  label?: string;
}
```

---

## 4. Configuration CORS

Le backend doit autoriser les requêtes depuis l'origine du frontend (`http://localhost:5173` par défaut pour Vite). À configurer dans `main.ts` :

```typescript
app.enableCors({ origin: 'http://localhost:5173' });
```

---

## 5. Contraintes non-fonctionnelles

- **Pas d'authentification** : aucun middleware d'auth, aucun token
- **Pas de multi-tenant** : toutes les données sont partagées
- **Validation** : class-validator sur les DTOs NestJS pour la robustesse minimale
- **Erreurs HTTP** : retourner des codes standard (400, 404, 500)
