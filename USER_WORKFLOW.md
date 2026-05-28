# Workflow utilisateur

Description des parcours utilisateur depuis le point de vue d'un **chef de laboratoire**.

---

## Acteur

**Chef de laboratoire** : responsable de la configuration des règles de relance de son établissement. Il connaît ses habitudes (délais, canaux préférés) et souhaite les modéliser sans compétence technique particulière.

---

## Parcours 1 — Créer un nouveau workflow

### Pré-condition
L'utilisateur ouvre l'application. La page d'accueil affiche la liste des workflows existants.

### Étapes

1. **Accéder à l'éditeur**
   - L'utilisateur clique sur « Nouveau workflow »
   - L'éditeur s'ouvre avec un canvas vide et un noeud « Examen effectué » posé par défaut

2. **Nommer le workflow**
   - Un champ de nom est disponible en haut de l'interface (ex. « Workflow standard 30j »)

3. **Ajouter des noeuds**
   - L'utilisateur ouvre la palette de noeuds (panneau latéral ou barre d'outils)
   - Il glisse un noeud « Attendre X jours » depuis la palette vers le canvas
   - Il répète l'opération pour les noeuds dont il a besoin (envois, conditions, etc.)

4. **Relier les noeuds**
   - L'utilisateur survole un noeud : des poignées de connexion apparaissent
   - Il clique-glisse d'une poignée de sortie vers l'entrée du noeud suivant pour créer une arête
   - Sur un noeud « Condition », deux poignées de sortie distinctes permettent de brancher les chemins « Oui » et « Non »

5. **Configurer les paramètres d'un noeud**
   - L'utilisateur clique sur un noeud
   - Un panneau de propriétés s'ouvre à droite (ou en modal)
   - Il renseigne les champs selon le type :
     - `Attendre X jours` → saisit le nombre de jours
     - `Envoi Email` → saisit un objet et un corps de message (factice)
     - `Condition` → choisit la règle dans une liste déroulante

6. **Supprimer un élément**
   - Sélectionner un noeud ou une arête et appuyer sur `Suppr` (ou clic sur icône de suppression)

7. **Sauvegarder**
   - L'utilisateur clique sur « Sauvegarder »
   - L'application effectue un appel `POST /workflows` (nouveau) ou `PUT /workflows/:id` (mise à jour)
   - Un feedback visuel confirme la sauvegarde (toast, bannière)

### Post-condition
Le workflow apparaît dans la liste de la page d'accueil.

---

## Parcours 2 — Modifier un workflow existant

### Pré-condition
Au moins un workflow est sauvegardé.

### Étapes

1. **Sélectionner un workflow**
   - Depuis la liste de la page d'accueil, l'utilisateur clique sur le nom d'un workflow
   - L'éditeur charge le graphe depuis l'API (`GET /workflows/:id`)

2. **Modifier le graphe**
   - Mêmes interactions que dans le Parcours 1 (ajout/suppression de noeuds, reconnexion d'arêtes, édition des paramètres)

3. **Sauvegarder les modifications**
   - Clic sur « Sauvegarder » → appel `PUT /workflows/:id`

---

## Parcours 3 (Bonus) — Consulter le dossier d'un patient fictif

### Pré-condition
Des patients fictifs existent en base (John Doe, Jane Doe). Voir [SEED_DATA.md](SEED_DATA.md).

### Étapes

1. **Accéder à la liste des patients**
   - Depuis la navigation, l'utilisateur accède à « Dossiers patients »

2. **Ouvrir un dossier**
   - L'utilisateur clique sur « John Doe » (ou « Jane Doe »)
   - La page affiche le graphe du workflow associé, avec un code visuel sur les noeuds :
     - **Vert / coché** : étapes déjà franchies
     - **Bleu / pulsant** : étape courante
     - **Gris** : étapes à venir

3. **Interpréter la progression**
   - L'utilisateur voit d'un coup d'œil où en est le patient dans son processus de relance
   - La progression est simulée (statique, non exécutée en temps réel)

---

## États de l'interface

| Écran | Description |
|-------|-------------|
| Page d'accueil | Liste des workflows enregistrés avec nom et date de modification |
| Éditeur | Canvas React Flow + palette + panneau propriétés |
| Dossier patient *(bonus)* | Graphe en lecture seule avec progression visuelle |

---

## Gestion des erreurs

| Situation | Comportement attendu |
|-----------|---------------------|
| Sauvegarde échoue (réseau) | Message d'erreur visible, données non perdues dans l'éditeur |
| Workflow introuvable (`/workflows/:id` → 404) | Message « Workflow introuvable », retour vers la liste |
| Canvas vide sauvegardé | Accepté (workflow valide mais sans logique) |
