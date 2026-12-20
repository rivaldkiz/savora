import { Routes, Route, useLocation } from "react-router";

// import Accueil from "../pages/Accueil.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import RegisterPage from "../pages/RegisterPage";
import DashboardAccueil from "../pages/DashboardAccueil";
import ClientLayout from "../components/ClientLayout";
import ErrorBoundary from "../components/ErrorBoundary";
import ErreurPage from "../pages/ErreurPage";
import Page404 from "../pages/Page404";
import MesTickets from "../pages/MesTickets";
import NouveauTicket from "../pages/NouveauTicket";
import TicketDetail from "../pages/TicketDetail";
import MesBiens from "../pages/MesBiens";
import BienDetail from "../pages/BienDetail";
import Notifications from "../pages/Notifications";
import NouvelleEntreprise from "../pages/NouvelleEntreprise";
// import { Navigate } from "react-router";
import EntrepriseTickets from "../pages/EntrepriseTickets";
import EntrepriseTicketDetail from "../pages/EntrepriseTicketDetail";
import EntrepriseMembres from "../pages/EntrepriseMembres";
import EntrepriseInterventions from "../pages/EntrepriseInterventions";
import EntrepriseInterventionDetail from "../pages/EntrepriseInterventionDetail";
import EntrepriseAbonnement from "../pages/EntrepriseAbonnement";
// import EntrepriseDashboard from "../pages/EntrepriseDashboard";
import EntrepriseAccueil from "../pages/EntrepriseAccueil";
import EntrepriseProduits from "../pages/EntrepriseProduits";
import EntrepriseVentes from "../pages/EntrepriseVentes";
import NouvelleVente from "../pages/NouvelleVente";
import VenteDetail from "../pages/VenteDetail";
import AdminDashboard from "../pages/AdminDashboard";
import AdminEntreprises from "../pages/AdminEntreprises";
import AdminPlans from "../pages/AdminPlans";
import AdminPaiements from "../pages/AdminPaiements";
import AdminUtilisateurs from "../pages/AdminUtilisateurs";
import AdminAudit from "../pages/AdminAudit";
import Profil from "../pages/Profil";
import EntrepriseParametres from "../pages/EntrepriseParametres";

function AppRoutes() {
    // L'URL sert de clé : changer de page efface l'erreur affichée
    const location = useLocation();

    return (
        <ErrorBoundary
            resetKey={location.pathname}
            fallback={({ error, reessayer }) => <ErreurPage error={error} reessayer={reessayer} />}
        >
            <Routes>
                {/* <Route path="/" element={<Accueil />} /> */}
                <Route path="/inscription" element={<RegisterPage />} />
                <Route path="/connexion" element={<LoginPage />} />

                {/* Dashboard client */}
                <Route element={<ClientLayout />}>
                    <Route path="/dashboard" element={<DashboardAccueil />} />
                    <Route path="/mes-biens" element={<MesBiens />} />
                    <Route path="/mes-biens/:id" element={<BienDetail />} />
                    <Route path="/mes-tickets" element={<MesTickets />} />
                    <Route path="/mes-tickets/nouveau" element={<NouveauTicket />} />
                    <Route path="/mes-tickets/:id" element={<TicketDetail />} />
                    <Route path="/profil" element={<Profil />} />
                    <Route path="/notifications" element={<Notifications />} />
                    <Route path="/inscription-entreprise" element={<NouvelleEntreprise />} />
                    <Route path="/entreprise/:entrepriseId" element={<EntrepriseAccueil />} />
                    <Route path="/entreprise/:entrepriseId/tickets" element={<EntrepriseTickets />} />
                    <Route path="/entreprise/:entrepriseId/tickets/:ticketId" element={<EntrepriseTicketDetail />} />
                    <Route path="/entreprise/:entrepriseId/membres" element={<EntrepriseMembres />} />
                    <Route path="/entreprise/:entrepriseId/interventions" element={<EntrepriseInterventions />} />
                    <Route path="/entreprise/:entrepriseId/interventions/:interventionId" element={<EntrepriseInterventionDetail />} />
                    <Route path="/entreprise/:entrepriseId/abonnement" element={<EntrepriseAbonnement />} />
                    <Route path="/entreprise/:entrepriseId/notifications" element={<Notifications />} />
                    <Route path="/entreprise/:entrepriseId/produits" element={<EntrepriseProduits />} />
                    <Route path="/entreprise/:entrepriseId/ventes" element={<EntrepriseVentes />} />
                    <Route path="/entreprise/:entrepriseId/ventes/nouvelle" element={<NouvelleVente />} />
                    <Route path="/entreprise/:entrepriseId/ventes/:acquisitionId" element={<VenteDetail />} />
                    <Route path="/entreprise/:entrepriseId/profil" element={<Profil />} />
                    <Route path="/entreprise/:entrepriseId/parametres" element={<EntrepriseParametres />} />

                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/entreprises" element={<AdminEntreprises />} />
                    <Route path="/admin/plans" element={<AdminPlans />} />
                    <Route path="/admin/paiements" element={<AdminPaiements />} />
                    <Route path="/admin/utilisateurs" element={<AdminUtilisateurs />} />
                    <Route path="/admin/audit" element={<AdminAudit />} />
                    <Route path="/admin/notifications" element={<Notifications />} />
                    <Route path="/admin/profil" element={<Profil />} />

                    {/* <Route path="/profil" element={<p className="p-lg">Profil</p>} /> */}
                </Route>

                {/* Toute adresse inconnue */}
                <Route path="*" element={<Page404 />} />
            </Routes>
        </ErrorBoundary>
    );
}

export default AppRoutes;