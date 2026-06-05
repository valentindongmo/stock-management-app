// Définition de toutes les pages de l'application avec leurs labels
export const PAGES = [
  { key: 'dashboard',        label: 'Dashboard' },
  { key: 'inventaire',       label: 'Inventaire' },
  { key: 'produits',         label: 'Produits' },
  { key: 'categories',       label: 'Catégories' },
  { key: 'mouvements-stock', label: 'Mouvements Stock' },
  { key: 'factures',         label: 'Factures' },
  { key: 'clients',          label: 'Clients' },
  { key: 'fournisseurs',     label: 'Fournisseurs' },
  { key: 'agences',          label: 'Agences' },
  { key: 'departements',     label: 'Départements' },
  { key: 'stagiaires',       label: 'Stagiaires' },
  { key: 'taches',           label: 'Tâches' },
] as const;

export type PageKey = typeof PAGES[number]['key'];
