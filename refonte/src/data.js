/* Données de démonstration, reprises des captures et de config.js de Brief-BW-Studio. */

export const MARQUES = [
  { id: 'bnw', label: 'Black & White Burger', color: '#1D1D1F', count: 12, fav: true },
  { id: 'marquise', label: 'Maison Marquise', color: '#C8A96A', count: 0, fav: true },
  { id: 'pokawa', label: 'Pokawa', color: '#FF7A59', count: 0, fav: false },
  { id: 'autre', label: 'Autre', color: '#8E8E93', count: 0, fav: false },
];

export const DEPARTEMENTS = ['Marketing', 'IT', 'Finances', 'Achats', 'Travaux', 'Direction', 'Restaurant / Franchisé', 'Autre'];

export const TYPES = [
  { id: 'campagne', label: 'Campagne Marketing', sub: 'Produit, offre, ouverture, événement', icon: 'Megaphone' },
  { id: 'packaging', label: 'Packaging', sub: 'Emballage, boîte, support produit', icon: 'Package' },
  { id: 'vitrophanie', label: 'Vitrophanie / Travaux', sub: 'Vitrine, façade, mur', icon: 'LayoutPanelTop' },
  { id: 'affiche', label: 'Affiche / Flyer', sub: 'Print A3, A5, PLV', icon: 'FileImage' },
  { id: 'menuboard', label: 'Menu board', sub: 'Écrans et bornes', icon: 'MonitorSmartphone' },
  { id: 'autre', label: 'Autre demande', sub: 'Toute autre demande créative', icon: 'Sparkles' },
];

/* Sous-options révélées en cascade selon la catégorie choisie */
export const SOUS_OPTIONS = {
  campagne: { titre: 'Genre de campagne', options: ['Produit avec prix', 'Image & Brand', 'Promo & Offre'] },
  packaging: { titre: 'Phase du packaging', options: ['Simulation initiale', 'Retour simulation', 'Adaptation patron'] },
  vitrophanie: { titre: 'Type de vitrophanie', options: ['Camouflage ouverture', 'Vitrine permanente'] },
};

export const SUPPORTS = [
  { id: 'post', label: 'Post carré', format: '1080×1080' },
  { id: 'story', label: 'Story / Reel', format: '1080×1920' },
  { id: 'affiche', label: 'Affiche / Flyer', format: 'A5' },
  { id: 'menuboard', label: 'Menu board', format: 'Écran borne' },
  { id: 'plv', label: 'PLV print', format: 'A3' },
  { id: 'banniere', label: 'Bannière web', format: '1200×628' },
];

export const STEPS = [
  { id: 1, label: "L'essentiel", sub: 'Qui fait la demande ?' },
  { id: 2, label: 'Le contexte', sub: 'Détails du projet' },
  { id: 3, label: 'Deadline', sub: 'Planning et priorité' },
  { id: 4, label: 'Récap', sub: 'Vérification et envoi' },
];

export const STATUTS = {
  soumis: { label: 'Soumis', color: '#8E8E93' },
  encours: { label: 'En cours', color: '#0A84FF' },
  simulation: { label: 'Simulation envoyée', color: '#BF5AF2' },
  valide: { label: 'Validé', color: '#30D158' },
  livre: { label: 'Livré', color: '#1D1D1F' },
};

export const PRIORITES = {
  normal: { label: 'Normal' },
  prioritaire: { label: 'Prioritaire' },
  urgent: { label: 'Urgent' },
};

/* jours relatifs à aujourd'hui : négatif = en retard */
export const BRIEFS = [
  { id: 'BW-20261126-122222-7054', titre: 'Franchise Expo Paris — stand et supports', demandeur: 'Karim', type: 'Autre demande', marque: 'bnw', priorite: 'normal', statut: 'soumis', jours: 36, assigne: 'K', mine: true },
  { id: 'BW-20261125-160150-2000', titre: 'Proposition logo burgers', demandeur: 'Ndieumbe Diop', type: 'Autre demande', marque: 'bnw', priorite: 'prioritaire', statut: 'simulation', jours: -2, assigne: 'K', mine: true },
  { id: 'BW-20261124-103531-7473', titre: 'Nouvelle direction artistique packaging', demandeur: 'Malak', type: 'Packaging', marque: 'bnw', priorite: 'prioritaire', statut: 'simulation', jours: -1, assigne: 'K', mine: false },
  { id: 'BW-20261122-175545-2838', titre: '2 Duratrans pour le restaurant Châtelet', demandeur: 'Mouna', type: 'Autre demande', marque: 'bnw', priorite: 'normal', statut: 'soumis', jours: 3, assigne: 'K', mine: true },
  { id: 'BW-20261118-090312-1180', titre: 'Smash Burger — post Instagram lancement', demandeur: 'Léa', type: 'Campagne Marketing', marque: 'bnw', priorite: 'urgent', statut: 'valide', jours: 5, assigne: 'S', mine: false },
  { id: 'BW-20261115-143020-5521', titre: 'Menu board hiver — bornes Lyon', demandeur: 'Hugo', type: 'Menu board', marque: 'bnw', priorite: 'normal', statut: 'livre', jours: -9, assigne: 'K', mine: true },
  { id: 'BW-20261112-101500-3307', titre: 'Vitrine permanente Carré de Soie', demandeur: 'Inès', type: 'Vitrophanie / Travaux', marque: 'bnw', priorite: 'normal', statut: 'livre', jours: -14, assigne: 'S', mine: false },
  { id: 'BW-20261109-161245-8890', titre: 'Affiche A3 — menu étudiant', demandeur: 'Yanis', type: 'Affiche / Flyer', marque: 'bnw', priorite: 'normal', statut: 'livre', jours: -18, assigne: 'K', mine: true },
];

export const CHARGE = { semaine: 3, capacite: 8 };
