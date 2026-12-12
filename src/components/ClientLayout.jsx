import { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import Sidebar from "./Sidebar";
import Header from "./dashboard/Header";
import { api } from "../lib/api";
import { versNotification } from "../lib/adapters";

/**
 * ClientLayout
 * Cadre du dashboard client : barre latérale + en-tête + page (Outlet).
 * Charge l'utilisateur connecté et ses notifications (actualisées toutes les 30 s).
 */
export default function ClientLayout() {
    const [profil, setProfil] = useState(null); // { user, memberships }
    const [notifications, setNotifications] = useState([]);
    const [erreur, setErreur] = useState("");
    const navigate = useNavigate();

    // Utilisateur connecté : retour à la connexion seulement si non connecté (401)
    useEffect(() => {
        api("/api/v1/auth/me")
            .then(setProfil)
            .catch((e) => {
                console.error("Erreur /me :", e.status, e.message, e.data);
                if (e.status === 401) navigate("/connexion");
                else setErreur(`${e.message} (code ${e.status ?? "réseau"})`);
            });
    }, [navigate]);

    const chargerNotifications = useCallback(() => {
        api("/api/v1/client/notifications")
            .then((data) => setNotifications(data.notifications.map(versNotification)))
            .catch((e) => {
                if (e.status === 401) navigate("/connexion"); // session expirée
                else console.error("Erreur notifications :", e.status, e.message);
            });
    }, [navigate]);

    // Chargement initial puis actualisation toutes les 30 secondes
    useEffect(() => {
        if (!profil) return;
        chargerNotifications();
        const minuteur = setInterval(chargerNotifications, 30000);
        return () => clearInterval(minuteur);
    }, [profil, chargerNotifications]);

    async function deconnexion() {
        await api("/api/v1/auth/logout", { method: "POST" }).catch(() => { });
        navigate("/connexion");
    }

    // Recharge l'utilisateur et ses entreprises (après création d'une entreprise, par exemple)
    function actualiser() {
        api("/api/v1/auth/me").then(setProfil).catch(() => { });
    }

    async function toutMarquerLu() {
        try {
            await api("/api/v1/client/notifications/read-all", { method: "POST" });
            setNotifications((liste) => liste.map((n) => ({ ...n, lue: true })));
        } catch {
            // en cas d'échec, les notifications restent non lues
        }
    }

    // Marque une notification comme lue (affichage immédiat, puis appel à l'API)
    async function marquerLue(id) {
        setNotifications((liste) => liste.map((n) => (n.id === id ? { ...n, lue: true } : n)));
        try {
            await api(`/api/v1/client/notifications/${id}/read`, { method: "POST" });
        } catch {
            chargerNotifications(); // en cas d'échec, on reprend l'état du serveur
        }
    }

    // Clic sur une notification : marquée comme lue, puis ouverture de son lien
    function ouvrirNotification(n) {
        if (!n.lue) marquerLue(n.id);
        if (n.lien) navigate(n.lien);
    }

    if (erreur) {
        return (
            <main className="p-lg">
                <p className="font-body text-body-md text-error-text">
                    Impossible de charger votre espace : {erreur}
                </p>
            </main>
        );
    }

    if (!profil) return null;

    const nbNonLues = notifications.filter((n) => !n.lue).length;

    return (
        <div className="min-h-screen flex bg-surface">
            <Sidebar nom={profil.user.nom} onDeconnexion={deconnexion} />

            <div className="flex-1 flex flex-col min-w-0">
                <Header
                    utilisateur={profil.user}
                    memberships={profil.memberships}
                    nbNonLues={nbNonLues}
                    onDeconnexion={deconnexion}
                />
                <Outlet
                    context={{
                        utilisateur: profil.user,
                        notifications,
                        toutMarquerLu,
                        ouvrirNotification,
                        actualiser,
                    }}
                />
            </div>
        </div>
    );
}