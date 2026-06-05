import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './lib/AuthContext';
import { PermissionProvider } from './lib/PermissionContext';
import theme from './lib/theme';

import LoginPage            from './pages/LoginPage';
import DashboardPage        from './pages/DashboardPage';
import ProduitsPage         from './pages/ProduitsPage';
import InventairePage       from './pages/InventairePage';
import FacturesPage         from './pages/FacturesPage';
import ClientsPage          from './pages/ClientsPage';
import CategoriesPage       from './pages/CategoriesPage';
import FournisseursPage     from './pages/FournisseursPage';
import AgencesPage          from './pages/AgencesPage';
import MouvementsStockPage  from './pages/MouvementsStockPage';
import StagiairesPage       from './pages/StagiairesPage';
import TachesPage           from './pages/TachesPage';
import UtilisateursPage     from './pages/UtilisateursPage';
import ParametresPage       from './pages/ParametresPage';
import DepartementsPage         from './pages/DepartementsPage';
import GestionPermissionsPage   from './pages/GestionPermissionsPage';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <PermissionProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login"            element={<LoginPage />} />
            <Route path="/dashboard"        element={<DashboardPage />} />
            <Route path="/produits"         element={<ProduitsPage />} />
            <Route path="/inventaire"       element={<InventairePage />} />
            <Route path="/factures"         element={<FacturesPage />} />
            <Route path="/clients"          element={<ClientsPage />} />
            <Route path="/categories"       element={<CategoriesPage />} />
            <Route path="/fournisseurs"     element={<FournisseursPage />} />
            <Route path="/agences"          element={<AgencesPage />} />
            <Route path="/mouvements-stock" element={<MouvementsStockPage />} />
            <Route path="/stagiaires"       element={<StagiairesPage />} />
            <Route path="/taches"           element={<TachesPage />} />
            <Route path="/utilisateurs"     element={<UtilisateursPage />} />
            <Route path="/departements"      element={<DepartementsPage />} />
            <Route path="/permissions"       element={<GestionPermissionsPage />} />
            <Route path="/parametres"       element={<ParametresPage />} />
            <Route path="*"                 element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
        </PermissionProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
