import { useOutletContext } from "react-router";
import EntrepriseDashboard from "./EntrepriseDashboard";
import EntrepriseDashboardSav from "./EntrepriseDashboardSav";
import EntrepriseDashboardTechnicien from "./EntrepriseDashboardTechnicien";

/**
 * EntrepriseAccueil
 * Page d'accueil de l'espace entreprise : un tableau de bord par rôle.
 */
export default function EntrepriseAccueil() {
    const { membreActif } = useOutletContext();

    if (membreActif.role === "TECHNICIEN") return <EntrepriseDashboardTechnicien />;
    if (membreActif.role === "AGENT_SAV") return <EntrepriseDashboardSav />;
    return <EntrepriseDashboard />;
}