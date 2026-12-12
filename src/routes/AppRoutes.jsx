import { Routes, Route, useLocation } from "react-router";

import Accueil from "../pages/Accueil.jsx";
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


function AppRoutes() {
    // L'URL sert de clé : changer de page efface l'erreur affichée
    const location = useLocation();

    return (
        <ErrorBoundary
            resetKey={location.pathname}
            fallback={({ error, reessayer }) => <ErreurPage error={error} reessayer={reessayer} />}
        >
            <Routes>
                <Route path="/" element={<Accueil />} />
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
                    <Route path="/notifications" element={<Notifications />} />
                    <Route path="/inscription-entreprise" element={<NouvelleEntreprise />} />
                    {/* <Route path="/profil" element={<p className="p-lg">Profil</p>} /> */}
                </Route>

                {/* Toute adresse inconnue */}
                <Route path="*" element={<Page404 />} />
            </Routes>
        </ErrorBoundary>
    );
}

export default AppRoutes;