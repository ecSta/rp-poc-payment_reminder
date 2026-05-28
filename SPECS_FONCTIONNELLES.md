# Spécifications fonctionnelles

## 1. Vue d'ensemble

L'éditeur visuel de workflows permet à un chef de laboratoire de modéliser, sauvegarder et recharger des séquences de relance patient multi-canal. L'interface s'inspire d'outils comme n8n ou Zapier : un canvas sur lequel on pose des noeuds reliés par des arêtes.

---

## 2. Types de noeuds

### 2.1 Départ

- **Identifiant de type** : `start`
- **Label** : « Examen effectué »
- **Rôle** : point d'entrée unique du workflow ; tout graphe en possède exactement un
- **Paramètres** : aucun

### 2.2 Actions d'envoi

Ces noeuds représentent un envoi factice vers le patient (aucun message n'est réellement transmis).

| Type | Label affiché | Canal |
|------|--------------|-------|
| `send_email` | Envoi Email | Email |
| `send_sms` | Envoi SMS | SMS |
| `send_whatsapp` | Envoi WhatsApp | WhatsApp |
| `send_postal` | Envoi Courrier postal | Courrier |

**Paramètres communs** :
- `subject` *(email uniquement)* : objet du message
- `body` : corps du message (texte libre, factice)

### 2.3 Temporisation

- **Identifiant de type** : `wait`
- **Label** : « Attendre X jours »
- **Paramètres** :
  - `days` : nombre entier de jours à attendre avant de passer au noeud suivant

### 2.4 Condition

- **Identifiant de type** : `condition`
- **Rôle** : branchement dynamique selon une règle booléenne
- **Deux sous-types** :

#### Disponibilité d'une donnée patient

| Condition | Libellé |
|-----------|---------|
| `has_email` | L'email du patient est connu |
| `has_phone` | Le numéro de téléphone est connu |
| `has_whatsapp` | Le patient dispose de WhatsApp |

#### Résultat d'une action précédente

| Condition | Libellé |
|-----------|---------|
| `email_bounced` | Le dernier email a été rejeté (bounce) |
| `email_opened` | Le dernier email a été ouvert |
| `sms_delivered` | Le dernier SMS a été délivré |

**Arêtes de sortie** : un noeud condition possède toujours **deux** sorties, labellisées `Oui` et `Non`.

### 2.5 Fin

- **Identifiant de type** : `end`
- **Label** : « Fin »
- **Rôle** : terminaison du workflow ; un graphe peut en posséder plusieurs (chemins alternatifs)
- **Paramètres** : aucun

---

## 3. Capacités de l'éditeur

### 3.1 Manipulation des noeuds

- Ajouter un noeud depuis une palette latérale (glisser-déposer ou clic)
- Supprimer un noeud sélectionné
- Déplacer librement un noeud sur le canvas

### 3.2 Manipulation des arêtes

- Créer une arête en reliant la poignée de sortie d'un noeud à l'entrée d'un autre
- Supprimer une arête existante
- Labelliser les arêtes issues d'un noeud `condition` avec `Oui` / `Non`

### 3.3 Édition des paramètres

- Cliquer sur un noeud ouvre un panneau latéral de propriétés
- Le panneau affiche les champs éditables selon le type du noeud
- Les modifications sont appliquées en temps réel sur le canvas

### 3.4 Persistance

- **Sauvegarder** : appel API vers le backend pour créer ou mettre à jour le workflow
- **Lister** : affichage de la liste des workflows existants au chargement de l'application
- **Recharger** : sélectionner un workflow dans la liste pour le rouvrir dans l'éditeur

---

## 4. Scénario illustratif

> Cet exemple illustre la souplesse attendue ; l'éditeur doit permettre de composer n'importe quelle variante.

```
[Examen effectué]
       |
  [Attendre 7 jours]
       |
  [Condition : email connu ?]
   Oui |              | Non
       |              |
[Envoi Email]   [Condition : WhatsApp ?]
       |          Oui |          | Non
  [Condition :        |          |
   mail rejeté ?] [Envoi    [Envoi SMS]
   Oui |   | Non  WhatsApp]     |
       |   |          |         |
  (même   (fin        +----+----+
  chemin   ou              |
  WhatsApp) autre)   [Attendre jusqu'à J+15]
                          |
                    [Envoi Courrier postal]
                          |
                    [Attendre jusqu'à J+30]
                          |
                        [Fin]
```

Lecture :
- **J+7** : si l'email est connu → envoi email ; si rejeté → tenter WhatsApp ; sinon SMS
- Si l'email est inconnu → tenter WhatsApp ; sinon SMS
- **J+15** : si toujours sans réponse → courrier postal
- **J+30** : fin du workflow

---

## 5. Périmètre exclu

- Envois réels (email, SMS, WhatsApp, courrier)
- Configuration de providers de messagerie
- Authentification et gestion des utilisateurs
- Logique d'exécution réelle des workflows (cron, scheduler)
- Gestion des droits et multi-tenant
