import client from '../api/client';
import type {
  ApiResponse, AuthUser, Produit, Categorie, Fournisseur, Agence, Client, Role,
  Utilisateur, Facture, MouvementStock, Stagiaire, Tache, DashboardStats, InventaireComplet,
  VenteJour, VenteSemaine, VenteMois, VenteAnnee, StockProduit, Departement, Permission,
} from './types';

const data = <T>(res: { data: ApiResponse<T> }) => res.data.data;

// ── AUTH ──
export const authApi = {
  login: (email: string, password: string) =>
    client.post<ApiResponse<AuthUser>>('/api/auth/login', { email, password }).then(data),
  register: (payload: object) =>
    client.post<ApiResponse<AuthUser>>('/api/auth/register', payload).then(data),
};

// ── PRODUITS ──
export const produitsApi = {
  list: () => client.get<ApiResponse<Produit[]>>('/api/produits').then(data),
  get: (id: number) => client.get<ApiResponse<Produit>>(`/api/produits/${id}`).then(data),
  create: (p: object) => client.post<ApiResponse<Produit>>('/api/produits', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Produit>>(`/api/produits/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/produits/${id}`),
  search: (type: string) => client.get<ApiResponse<Produit[]>>(`/api/produits/search?type=${type}`).then(data),
  stockFaible: (seuil = 5) => client.get<ApiResponse<Produit[]>>(`/api/produits/stock-faible?seuil=${seuil}`).then(data),
};

// ── CATEGORIES ──
export const categoriesApi = {
  list: () => client.get<ApiResponse<Categorie[]>>('/api/categories').then(data),
  create: (p: object) => client.post<ApiResponse<Categorie>>('/api/categories', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Categorie>>(`/api/categories/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/categories/${id}`),
};

// ── FOURNISSEURS ──
export const fournisseursApi = {
  list: () => client.get<ApiResponse<Fournisseur[]>>('/api/fournisseurs').then(data),
  create: (p: object) => client.post<ApiResponse<Fournisseur>>('/api/fournisseurs', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Fournisseur>>(`/api/fournisseurs/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/fournisseurs/${id}`),
};

// ── AGENCES ──
export const agencesApi = {
  list: () => client.get<ApiResponse<Agence[]>>('/api/agences').then(data),
  create: (p: object) => client.post<ApiResponse<Agence>>('/api/agences', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Agence>>(`/api/agences/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/agences/${id}`),
};

// ── CLIENTS ──
export const clientsApi = {
  list: () => client.get<ApiResponse<Client[]>>('/api/clients').then(data),
  create: (p: object) => client.post<ApiResponse<Client>>('/api/clients', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Client>>(`/api/clients/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/clients/${id}`),
  search: (nom: string) => client.get<ApiResponse<Client[]>>(`/api/clients/search?nom=${nom}`).then(data),
};

// ── UTILISATEURS ──
export const utilisateursApi = {
  list: () => client.get<ApiResponse<Utilisateur[]>>('/api/utilisateurs').then(data),
  create: (p: object) => client.post<ApiResponse<Utilisateur>>('/api/utilisateurs', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Utilisateur>>(`/api/utilisateurs/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/utilisateurs/${id}`),
};

// ── ROLES ──
export const rolesApi = {
  list: () => client.get<ApiResponse<Role[]>>('/api/roles').then(data),
};

// ── DÉPARTEMENTS ──
export const departementsApi = {
  list:   ()               => client.get<ApiResponse<Departement[]>>('/api/departements').then(data),
  create: (p: object)      => client.post<ApiResponse<Departement>>('/api/departements', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Departement>>(`/api/departements/${id}`, p).then(data),
  delete: (id: number)     => client.delete(`/api/departements/${id}`),
};

// ── FACTURES ──
export const facturesApi = {
  list: () => client.get<ApiResponse<Facture[]>>('/api/factures').then(data),
  get: (id: number) => client.get<ApiResponse<Facture>>(`/api/factures/${id}`).then(data),
  create: (p: object) => client.post<ApiResponse<Facture>>('/api/factures', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Facture>>(`/api/factures/${id}`, p).then(data),
  updateStatut: (id: number, statut: string) =>
    client.patch<ApiResponse<Facture>>(`/api/factures/${id}/statut?statut=${statut}`).then(data),
  confirmerImpression: (id: number) =>
    client.post<ApiResponse<Facture>>(`/api/factures/${id}/imprimer`).then(data),
  delete: (id: number) => client.delete(`/api/factures/${id}`),
  byClient: (clientId: number) => client.get<ApiResponse<Facture[]>>(`/api/factures/client/${clientId}`).then(data),
};

// ── PERMISSIONS ──
export const permissionsApi = {
  getByUser:  (id: number)            => client.get<ApiResponse<Permission[]>>(`/api/permissions/utilisateur/${id}`).then(data),
  saveAll:    (id: number, p: object) => client.put<ApiResponse<Permission[]>>(`/api/permissions/utilisateur/${id}`, p).then(data),
};

// ── MOUVEMENTS STOCK ──
export const mouvementsApi = {
  list: () => client.get<ApiResponse<MouvementStock[]>>('/api/mouvements-stock').then(data),
  create: (p: object) => client.post<ApiResponse<MouvementStock>>('/api/mouvements-stock', p).then(data),
  byProduit: (id: number) => client.get<ApiResponse<MouvementStock[]>>(`/api/mouvements-stock/produit/${id}`).then(data),
};

// ── STAGIAIRES ──
export const stagiairesApi = {
  list: () => client.get<ApiResponse<Stagiaire[]>>('/api/stagiaires').then(data),
  create: (p: object) => client.post<ApiResponse<Stagiaire>>('/api/stagiaires', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Stagiaire>>(`/api/stagiaires/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/stagiaires/${id}`),
};

// ── TACHES ──
export const tachesApi = {
  list: () => client.get<ApiResponse<Tache[]>>('/api/taches').then(data),
  create: (p: object) => client.post<ApiResponse<Tache>>('/api/taches', p).then(data),
  update: (id: number, p: object) => client.put<ApiResponse<Tache>>(`/api/taches/${id}`, p).then(data),
  delete: (id: number) => client.delete(`/api/taches/${id}`),
};

// ── DASHBOARD ──
export const dashboardApi = {
  stats: () => client.get<ApiResponse<DashboardStats>>('/api/dashboard').then(data),
};

// ── INVENTAIRE ──
export const inventaireApi = {
  complet: () => client.get<ApiResponse<InventaireComplet>>('/api/inventaire').then(data),
  parJour: () => client.get<ApiResponse<VenteJour[]>>('/api/inventaire/jour').then(data),
  parJourPeriode: (debut: string, fin: string) =>
    client.get<ApiResponse<VenteJour[]>>(`/api/inventaire/jour/periode?debut=${debut}&fin=${fin}`).then(data),
  parSemaine: () => client.get<ApiResponse<VenteSemaine[]>>('/api/inventaire/semaine').then(data),
  parMois: () => client.get<ApiResponse<VenteMois[]>>('/api/inventaire/mois').then(data),
  parAnnee: () => client.get<ApiResponse<VenteAnnee[]>>('/api/inventaire/annee').then(data),
  stockParProduit: () => client.get<ApiResponse<StockProduit[]>>('/api/inventaire/stock').then(data),
  mouvementsProduit: (id: number, debut?: string, fin?: string) => {
    const params = debut && fin ? `?debut=${debut}&fin=${fin}` : '';
    return client.get<ApiResponse<MouvementStock[]>>(`/api/inventaire/stock/${id}/mouvements${params}`).then(data);
  },
};
