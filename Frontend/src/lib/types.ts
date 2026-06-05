export interface Permission {
  page: string; peutVoir: boolean; peutCreer: boolean; peutModifier: boolean; peutSupprimer: boolean;
}
export interface AuthUser {
  token: string; id: number; nom: string; prenom: string; email: string; role: string;
  permissions?: Permission[];
}
export interface ApiResponse<T> { success: boolean; message: string; data: T; }

export interface Produit {
  id: number; type: string; format?: string; grammage?: string;
  prixUnitaire: number; quantiteStock: number;
  categorieId?: number; categorieLibelle?: string;
  fournisseurId?: number; fournisseurRaisonSociale?: string;
  agenceId?: number; agenceNom?: string;
}
export interface Categorie { id: number; libelle: string; description?: string; }
export interface Fournisseur { id: number; raisonSociale: string; contact: string; adresse: string; }
export interface Agence { id: number; nom: string; adresse: string; ville: string; }
export interface Client { id: number; nom: string; type?: string; adresse?: string; tel?: string; email?: string; utilisateurId?: number; utilisateurNom?: string; }
export interface Role { id: number; nom: string; }
export interface Utilisateur { id: number; nom: string; prenom: string; tel?: string; email: string; roleNom: string; }

export interface LigneFacture { id: number; produitId: number; produitType: string; quantite: number; prixUnitaire: number; montant: number; }
export interface Facture {
  id: number; numero: string; date: string; statut: 'EN_ATTENTE' | 'PAYEE' | 'ANNULEE';
  montant: number; modePaiement?: string; clientId: number; clientNom: string; lignes: LigneFacture[];
}

export interface MouvementStock { id: number; type: 'ENTREE' | 'SORTIE'; quantite: number; date: string; motif?: string; produitId: number; produitType: string; }
export interface Departement { id: number; nom: string; description?: string; nbStagiaires: number; }
export interface Stagiaire { id: number; ecole: string; niveau: string; dateDebut: string; dateFin: string; roleId: number; roleNom: string; departementId?: number; departementNom?: string; }
export interface Tache { id: number; libelle: string; description?: string; dateDebut?: string; dateFin?: string; progression: number; utilisateurId: number; utilisateurNom: string; }

export interface DashboardStats {
  totalProduits: number; totalClients: number; totalFournisseurs: number;
  chiffreAffaires: number; facturesEnAttente: number; stockFaible: number;
  totalTaches: number; totalStagaires: number;
  facturesRecentes: Array<{ id: number; numero: string; date: string; statut: string; montant: number; clientNom: string }>;
  topProduits: Array<{ id: number; type: string; quantiteStock: number; prixUnitaire: number }>;
}

export interface VenteJour { date: string; nbProduitsVendus: number; nbFactures: number; montantTotal: number; }
export interface VenteSemaine { annee: number; semaine: number; debutSemaine: string; nbProduitsVendus: number; montantTotal: number; }
export interface VenteMois { annee: number; mois: number; nomMois: string; nbProduitsVendus: number; montantTotal: number; }
export interface VenteAnnee { annee: number; nbProduitsVendus: number; nbFactures: number; montantTotal: number; }
export interface InventaireComplet { parJour: VenteJour[]; parSemaine: VenteSemaine[]; parMois: VenteMois[]; parAnnee: VenteAnnee[]; }

export interface StockProduit {
  produitId: number; produitType: string; format?: string; grammage?: string;
  prixUnitaire: number; stockActuel: number; stockInitial: number;
  quantiteVendue: number; montantVentes: number;
  mouvements: MouvementStock[];
}
