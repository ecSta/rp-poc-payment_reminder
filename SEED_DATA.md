# Données de seed — Exemples et patients fictifs

Ces données sont destinées à être insérées via `prisma/seed.ts` pour permettre de tester l'application sans partir d'un état vide.

---

## 1. Workflows pré-enregistrés

### Workflow A — « Standard 30 jours »

Séquence complète couvrant tous les canaux sur 30 jours.

**Noeuds :**

```json
[
  {
    "id": "n-start",
    "type": "start",
    "position": { "x": 300, "y": 50 },
    "data": { "label": "Examen effectué", "params": {} }
  },
  {
    "id": "n-wait-7",
    "type": "wait",
    "position": { "x": 300, "y": 150 },
    "data": { "label": "Attendre 7 jours", "params": { "days": 7 } }
  },
  {
    "id": "n-cond-email",
    "type": "condition",
    "position": { "x": 300, "y": 270 },
    "data": { "label": "Email connu ?", "params": { "conditionKey": "has_email" } }
  },
  {
    "id": "n-send-email",
    "type": "send_email",
    "position": { "x": 150, "y": 400 },
    "data": {
      "label": "Envoi Email",
      "params": {
        "subject": "Règlement de votre examen",
        "body": "Bonjour, nous vous rappelons que le règlement de votre examen est en attente. Merci de vous acquitter de cette somme dans les meilleurs délais."
      }
    }
  },
  {
    "id": "n-cond-bounce",
    "type": "condition",
    "position": { "x": 150, "y": 530 },
    "data": { "label": "Mail rejeté ?", "params": { "conditionKey": "email_bounced" } }
  },
  {
    "id": "n-cond-whatsapp-1",
    "type": "condition",
    "position": { "x": 0, "y": 660 },
    "data": { "label": "A WhatsApp ?", "params": { "conditionKey": "has_whatsapp" } }
  },
  {
    "id": "n-send-whatsapp",
    "type": "send_whatsapp",
    "position": { "x": -100, "y": 790 },
    "data": {
      "label": "Envoi WhatsApp",
      "params": { "body": "Bonjour, rappel concernant le règlement de votre examen." }
    }
  },
  {
    "id": "n-send-sms-fallback",
    "type": "send_sms",
    "position": { "x": 100, "y": 790 },
    "data": {
      "label": "Envoi SMS",
      "params": { "body": "Rappel règlement examen anapath. Contactez votre laboratoire." }
    }
  },
  {
    "id": "n-cond-whatsapp-2",
    "type": "condition",
    "position": { "x": 450, "y": 400 },
    "data": { "label": "A WhatsApp ?", "params": { "conditionKey": "has_whatsapp" } }
  },
  {
    "id": "n-send-whatsapp-2",
    "type": "send_whatsapp",
    "position": { "x": 350, "y": 530 },
    "data": {
      "label": "Envoi WhatsApp",
      "params": { "body": "Bonjour, rappel concernant le règlement de votre examen." }
    }
  },
  {
    "id": "n-send-sms-2",
    "type": "send_sms",
    "position": { "x": 550, "y": 530 },
    "data": {
      "label": "Envoi SMS",
      "params": { "body": "Rappel règlement examen anapath. Contactez votre laboratoire." }
    }
  },
  {
    "id": "n-wait-15",
    "type": "wait",
    "position": { "x": 300, "y": 920 },
    "data": { "label": "Attendre jusqu'à J+15", "params": { "days": 8 } }
  },
  {
    "id": "n-send-postal",
    "type": "send_postal",
    "position": { "x": 300, "y": 1040 },
    "data": {
      "label": "Envoi Courrier postal",
      "params": { "body": "Madame, Monsieur, malgré nos précédentes relances, votre règlement reste en attente..." }
    }
  },
  {
    "id": "n-wait-30",
    "type": "wait",
    "position": { "x": 300, "y": 1160 },
    "data": { "label": "Attendre jusqu'à J+30", "params": { "days": 15 } }
  },
  {
    "id": "n-end",
    "type": "end",
    "position": { "x": 300, "y": 1280 },
    "data": { "label": "Fin", "params": {} }
  }
]
```

**Arêtes :**

```json
[
  { "id": "e1", "source": "n-start", "target": "n-wait-7" },
  { "id": "e2", "source": "n-wait-7", "target": "n-cond-email" },
  { "id": "e3", "source": "n-cond-email", "target": "n-send-email", "sourceHandle": "yes", "label": "Oui" },
  { "id": "e4", "source": "n-cond-email", "target": "n-cond-whatsapp-2", "sourceHandle": "no", "label": "Non" },
  { "id": "e5", "source": "n-send-email", "target": "n-cond-bounce" },
  { "id": "e6", "source": "n-cond-bounce", "target": "n-cond-whatsapp-1", "sourceHandle": "yes", "label": "Oui" },
  { "id": "e7", "source": "n-cond-bounce", "target": "n-wait-15", "sourceHandle": "no", "label": "Non" },
  { "id": "e8", "source": "n-cond-whatsapp-1", "target": "n-send-whatsapp", "sourceHandle": "yes", "label": "Oui" },
  { "id": "e9", "source": "n-cond-whatsapp-1", "target": "n-send-sms-fallback", "sourceHandle": "no", "label": "Non" },
  { "id": "e10", "source": "n-cond-whatsapp-2", "target": "n-send-whatsapp-2", "sourceHandle": "yes", "label": "Oui" },
  { "id": "e11", "source": "n-cond-whatsapp-2", "target": "n-send-sms-2", "sourceHandle": "no", "label": "Non" },
  { "id": "e12", "source": "n-send-whatsapp", "target": "n-wait-15" },
  { "id": "e13", "source": "n-send-sms-fallback", "target": "n-wait-15" },
  { "id": "e14", "source": "n-send-whatsapp-2", "target": "n-wait-15" },
  { "id": "e15", "source": "n-send-sms-2", "target": "n-wait-15" },
  { "id": "e16", "source": "n-wait-15", "target": "n-send-postal" },
  { "id": "e17", "source": "n-send-postal", "target": "n-wait-30" },
  { "id": "e18", "source": "n-wait-30", "target": "n-end" }
]
```

---

### Workflow B — « Express email uniquement »

Workflow simplifié pour les laboratoires qui n'utilisent que l'email.

**Noeuds :**

```json
[
  {
    "id": "n-start",
    "type": "start",
    "position": { "x": 300, "y": 50 },
    "data": { "label": "Examen effectué", "params": {} }
  },
  {
    "id": "n-wait-3",
    "type": "wait",
    "position": { "x": 300, "y": 150 },
    "data": { "label": "Attendre 3 jours", "params": { "days": 3 } }
  },
  {
    "id": "n-send-email-1",
    "type": "send_email",
    "position": { "x": 300, "y": 270 },
    "data": {
      "label": "1er rappel Email",
      "params": {
        "subject": "Rappel : règlement examen en attente",
        "body": "Bonjour, nous vous rappelons que votre règlement est en attente."
      }
    }
  },
  {
    "id": "n-wait-7",
    "type": "wait",
    "position": { "x": 300, "y": 390 },
    "data": { "label": "Attendre 7 jours", "params": { "days": 7 } }
  },
  {
    "id": "n-send-email-2",
    "type": "send_email",
    "position": { "x": 300, "y": 510 },
    "data": {
      "label": "2e rappel Email",
      "params": {
        "subject": "Dernier rappel : règlement examen",
        "body": "Bonjour, sans règlement de votre part sous 7 jours, votre dossier sera transmis à notre service de recouvrement."
      }
    }
  },
  {
    "id": "n-end",
    "type": "end",
    "position": { "x": 300, "y": 630 },
    "data": { "label": "Fin", "params": {} }
  }
]
```

**Arêtes :**

```json
[
  { "id": "e1", "source": "n-start", "target": "n-wait-3" },
  { "id": "e2", "source": "n-wait-3", "target": "n-send-email-1" },
  { "id": "e3", "source": "n-send-email-1", "target": "n-wait-7" },
  { "id": "e4", "source": "n-wait-7", "target": "n-send-email-2" },
  { "id": "e5", "source": "n-send-email-2", "target": "n-end" }
]
```

---

## 2. Patients fictifs

### John Doe

| Champ | Valeur |
|-------|--------|
| Prénom | John |
| Nom | Doe |
| Email | john.doe@example.com |
| Téléphone | +33 6 12 34 56 78 |
| WhatsApp | Oui |
| Workflow associé | **Standard 30 jours** |

**Progression simulée** (à mi-parcours) :
- Étapes franchies : `n-start` → `n-wait-7` → `n-cond-email` → `n-send-email` → `n-cond-bounce`
- Étape courante : `n-wait-15` (en attente du courrier postal)
- Étapes à venir : `n-send-postal` → `n-wait-30` → `n-end`

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+33612345678",
  "hasWhatsApp": true,
  "currentNodeId": "n-wait-15",
  "completedNodeIds": ["n-start", "n-wait-7", "n-cond-email", "n-send-email", "n-cond-bounce"]
}
```

---

### Jane Doe

| Champ | Valeur |
|-------|--------|
| Prénom | Jane |
| Nom | Doe |
| Email | *(inconnu)* |
| Téléphone | +33 7 98 76 54 32 |
| WhatsApp | Non |
| Workflow associé | **Express email uniquement** |

**Progression simulée** (début du workflow) :
- Étapes franchies : `n-start`
- Étape courante : `n-wait-3` (attente avant 1er rappel)
- Étapes à venir : `n-send-email-1` → `n-wait-7` → `n-send-email-2` → `n-end`

```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": null,
  "phone": "+33798765432",
  "hasWhatsApp": false,
  "currentNodeId": "n-wait-3",
  "completedNodeIds": ["n-start"]
}
```

---

## 3. Script de seed Prisma

`backend/prisma/seed.ts` devra :

1. Créer le Workflow A « Standard 30 jours » avec les noeuds et arêtes ci-dessus
2. Créer le Workflow B « Express email uniquement »
3. Créer John Doe lié au Workflow A avec la progression définie
4. Créer Jane Doe liée au Workflow B avec la progression définie

```typescript
// backend/prisma/seed.ts (structure)
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const workflowA = await prisma.workflow.create({ data: { name: 'Standard 30 jours', nodes: [...], edges: [...] } });
  const workflowB = await prisma.workflow.create({ data: { name: 'Express email uniquement', nodes: [...], edges: [...] } });

  await prisma.patient.create({
    data: {
      firstName: 'John', lastName: 'Doe',
      email: 'john.doe@example.com', phone: '+33612345678', hasWhatsApp: true,
      workflowId: workflowA.id,
      currentNodeId: 'n-wait-15',
      completedNodeIds: ['n-start', 'n-wait-7', 'n-cond-email', 'n-send-email', 'n-cond-bounce'],
    },
  });

  await prisma.patient.create({
    data: {
      firstName: 'Jane', lastName: 'Doe',
      phone: '+33798765432', hasWhatsApp: false,
      workflowId: workflowB.id,
      currentNodeId: 'n-wait-3',
      completedNodeIds: ['n-start'],
    },
  });
}

main().finally(() => prisma.$disconnect());
```
