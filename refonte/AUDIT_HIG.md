# Brief Studio — Audit Apple HIG et refonte

Base de l'audit : les deux captures (formulaire « Nouvelle demande », étape 1, et tableau de bord), plus le code de Brief-BW-Studio.

---

## Phase 1 — Audit selon les 3 piliers d'Apple

### 1. Clarté (Clarity)

| # | Problème constaté | Solution dans la refonte |
|---|---|---|
| C1 | **Fond crème `#F4F2ED`.** Il jaunit tout l'écran, réduit le contraste des gris (le texte secondaire tombe sous 3:1) et donne un aspect « papier vieilli ». | Fond gris froid Apple `#F5F5F7`, cartes blanches. Texte secondaire `#6E6E73`, soit 5:1 sur blanc. |
| C2 | **Cartes de liste surchargées.** Chaque ligne du tableau affiche titre, identifiant `BW-20261126-122222-7054`, badge de type, badge de marque noir, pastille de priorité, pastille de statut en capitales, date et avatar : 7 signaux pour une seule demande. | Une ligne = titre + « demandeur · type ». La marque devient un point de couleur, la priorité n'apparaît que si elle n'est pas « Normal », le statut devient un point + libellé en casse normale. L'identifiant passe dans le panneau de détail. |
| C3 | **Étiquettes en capitales partout** (« SIMULATION ENVOYÉE », « AUTRE DEMANDE », « PRIORITÉS DU JOUR », « CHARGE SEMAINE »…). Les capitales se lisent 10 à 15 % moins vite et crient toutes au même niveau. | Casse normale pour tout le contenu. Les capitales sont réservées aux petits sur-titres (« ÉTAPE 1 SUR 4 », en-têtes de colonnes), avec un espacement de lettres de 0,06 em. |
| C4 | **Hiérarchie typographique plate.** Titres d'écran, titres de cartes et libellés ont des tailles proches ; seule la graisse les distingue. | Échelle nette : 56 px pour les chiffres monumentaux, 30 et 32 px pour les titres d'écran (−0,025 em), 17–20 px pour les titres de carte, 15–16 px pour le corps, 13 px pour le secondaire. |
| C5 | **Doublons de navigation.** « Tableau de bord » et « Demandes » dans la sidebar ; deux boutons « Nouvelle demande » ; « Actualiser » alors que les données sont en temps réel. | Une seule entrée par destination. « Nouvelle demande » vit dans la sidebar (et dans l'en-tête sur mobile). « Actualiser » est supprimé, remplacé par l'indicateur « Sync » en bas de la sidebar. |
| C6 | **Formulaire, étape 1.** « Département » est un menu déroulant souligné et « Prénom et nom » une ligne avec une consigne en italique : deux styles de champ différents sur la même ligne. | Un seul style de champ : fond `#F5F5F7`, 48 px de haut, rayon 16 px. La consigne passe dans le message d'erreur contextuel, en clair. |

### 2. Déférence (Deference)

| # | Problème constaté | Solution dans la refonte |
|---|---|---|
| D1 | **4 gros blocs KPI saturés** (noir, orange, rouge, vert en dégradé) occupent tout le haut de l'écran. Le rouge « 2 EN RETARD » et le vert « 83 % » se battent pour l'attention, et le bloc orange affiche « 0 » en grand : de la couleur maximale pour une information nulle. | Cartes blanches façon Santé / Fitness : chiffre monumental en noir, et la couleur réduite à un **indicateur** (point, anneau de progression, mini-courbe). Quand il n'y a rien, la carte le dit calmement (« ✓ Tout est à l'heure »). |
| D2 | **Bloc « Priorités du jour » noir et plein** + panneau « Répartition » avec 6 barres. Il rivalise avec la liste, qui est pourtant le vrai contenu. | Carte blanche « À traiter en priorité », 3 éléments maximum, une information par ligne (titre, demandeur, échéance), avec un filet de couleur à gauche comme seul signal. La répartition part dans Statistiques. |
| D3 | **Badges de marque noirs pleins** (« Black & White Burger ») répétés sur chaque ligne : la chrome est plus lourde que le titre. | Point de couleur de la marque, à côté du titre. |
| D4 | **« Intégrations · Monday · Gmail · WhatsApp » et « Statistiques & analyses »** repliés en bas du tableau de bord : ce sont des outils d'administration, pas du contenu quotidien. | Retirés du tableau de bord ; à placer dans Statistiques et dans les réglages. |
| D5 | **Formulaire : le module IA et la grille des types** ont le même poids visuel que les champs obligatoires. | Le module IA est mis en avant, mais par un effet subtil (filet lumineux animé) plutôt que par du volume. Les types sont de grandes tuiles neutres, et seule la tuile choisie passe en lime. |

### 3. Profondeur (Depth)

| # | Problème constaté | Solution dans la refonte |
|---|---|---|
| P1 | **Interface plate et cloisonnée.** Tout est sur le même plan, séparé par des bordures de 1 px grises. Rien n'indique ce qui flotte, ce qui est fixe, ni ce qui est au-dessus. | Trois plans : **fond** (`#F5F5F7`), **contenu** (cartes blanches avec ombre douce sur 2 couches), **chrome flottante** (en-tête, barre d'action, recherche, menus) en verre translucide. |
| P2 | **En-têtes collants opaques avec filet dur.** | Verre `rgba(255,255,255,0.72)` + `saturate(180%) blur(20px)` : le contenu défile visiblement dessous. Un filet clair en haut imite la lumière qui accroche la matière. Avec « Réduire la transparence », le verre devient opaque. |
| P3 | **Détail d'un brief.** Le tiroir s'ouvre sans lien spatial et ne se ferme qu'au « × ». | Panneau flottant (marge de 8 px, rayon 24 px, ombre `sheet`), qui assombrit légèrement le fond. On l'attrape au doigt : il suit 1:1, et un geste vif le ferme grâce à la projection de l'élan. Le voile s'éclaircit à mesure qu'on le tire. |
| P4 | **Menus et popovers centrés à l'écran.** | Menus en verre qui grandissent **depuis leur bouton** (`transform-origin` sur le bouton) et y retournent. |
| P5 | **Sélection d'une tuile de type = simple bordure.** | La tuile choisie passe en lime avec une coche qui apparaît en ressort ; le bouton principal lime a une lueur douce (`shadow-glow`) quand il est l'action attendue. |

---

## Phase 2 — Application des 20 règles

| Règle | Où et comment |
|---|---|
| **DA « Modern Apple / SaaS épuré »** | `tailwind.config.js` : `canvas #F5F5F7`, `night #0D0E11`, `lime #E2F129`, rayons 16 et 20 px, filet `rgba(0,0,0,.08)`. |
| **Couleurs raffinées** | Sidebar `#0D0E11` conservée ; lime réservé à l'action principale et à la sélection ; couleurs de statut uniquement en points et anneaux. |
| **Typographie** | SF Pro sur les appareils Apple, Inter ailleurs ; titres à −0,025 em, chiffres à −0,035 em, chiffres tabulaires. |
| **Loi de Hick** | Liste : 3 onglets + « Mes briefs » + 2 marques favorites visibles ; période, autres marques et export CSV regroupés dans « Filtres ». |
| **Loi de Miller** | « À traiter en priorité » plafonné à 3 éléments ; chaque ligne de liste porte 2 lignes de texte. |
| **Loi de Fitts** | Toutes les zones cliquables font au moins 44 px ; tuiles de type de 120 px ; bouton principal de 52 px. |
| **Loi de Jakob** | Recherche ⌘K façon Spotlight (flèches, Entrée, Échap), contrôles segmentés iOS, panneau qu'on fait glisser pour fermer. |
| **Loi de Postel** | `parseBrief()` : phrase libre, accents et casse ignorés (« B&W », « insta », « mi-juin », « 12,90 € », « urgent »). Suggestions cliquables, champs remplis surlignés un instant, message clair si rien n'est reconnu. |
| **Fréquence d'usage** | « Nouvelle demande » en tête de sidebar, filtre « Mes briefs » et marques favorites en accès direct. |
| **Seuil de Doherty** | Squelette affiché moins de 300 ms ; l'IA répond en 380 ms avec un retour immédiat (« Analyse… ») ; tout retour visuel au pointer-down. |
| **Ease in / ease out** | `motion.js` : ressorts sans rebond par défaut ; `cubic-bezier(0.22, 1, 0.36, 1)` pour les fondus. |
| **Timing** | 0,28 s pour les micro-interactions, 0,4 s pour les déplacements, 0,9 s pour les compteurs et anneaux. |
| **Anticipation / squash** | `whileTap: { scale: 0.97 }` sur boutons, pilules et tuiles ; 0,985 sur les grandes cartes. |
| **Staging** | Changement d'étape : l'ancien contenu sort d'un côté, le nouveau entre de l'autre, dans le sens de la progression (`stepSlide`). |
| **Arcs** | La barre de progression et le fond de l'étape active glissent d'une étape à l'autre (`layoutId`). |
| **Follow-through** | Choisir une catégorie fait apparaître ses sous-options en cascade (`stagger`). |
| **Secondary action** | La coche de sélection, le surlignage des champs remplis par l'IA et le compteur des KPI suivent l'action principale. |
| **Appeal** | Lueur conique qui tourne lentement autour du module IA ; coche dessinée à l'envoi (`pathLength`). |
| **Solid drawing** | Mini-courbe et anneau « Dans les délais » tracés en SVG animé ; matière verre cohérente partout. |
| **Exaggeration (mesurée)** | Seul geste avec rebond : le panneau de détail relâché (`springFlick`). Tout le reste est amorti, sans rebond. |

### Accessibilité
- `MotionConfig reducedMotion="user"` : avec « Réduire les animations », les déplacements disparaissent et les fondus restent.
- `prefers-reduced-transparency` : le verre devient opaque. `prefers-contrast: more` : les gris foncent.
- Contrastes : texte principal `#1D1D1F`, secondaire `#6E6E73` (5:1), erreurs `#C4271D`.
- Navigation clavier : ⌘K, flèches, Entrée et Échap dans la recherche ; Échap ferme le panneau ; contour visible au focus.

---

## Lancer la maquette

```bash
cd refonte
npm install
npm run dev     # http://localhost:5180  (#dashboard ou #wizard)
```

Fichiers : `src/screens/BriefWizard.jsx` (formulaire), `src/screens/Dashboard.jsx` (tableau de bord), `src/components/` (sidebar, recherche ⌘K, composants), `src/motion.js` (physique du mouvement), `tailwind.config.js` (jetons de design).

Les données sont fictives (`src/data.js`) : la maquette n'est pas branchée à Supabase.
