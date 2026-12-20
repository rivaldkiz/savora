import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useMatch, useNavigate } from "react-router";
import Sidebar from "./Sidebar";
import Header from "./dashboard/Header";
import { api } from "../lib/api";
import { versNotification } from "../lib/adapters";
import { libellesRole, liensAdmin, liensClient, liensEntreprise } from "../lib/constantes";

/**
 * ClientLayout
 * Cadre commun : barre latérale (tiroir sur mobile) + en-tête + page (Outlet).
 * Sert à l'espace client et à l'espace entreprise (adresses /entreprise/:id/...).
 * Chaque espace a ses propres notifications.
 */
export default function ClientLayout() {
    const [profil, setProfil] = useState(null); // { user, memberships }
    const [notifications, setNotifications] = useState([]);
    const [erreur, setErreur] = useState("");
    const [menuOuvert, setMenuOuvert] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Entreprise active, d'après l'adresse (null = espace client)
    const match = useMatch({ path: "/entreprise/:entrepriseId", end: false });
    const entrepriseId = match ? Number(match.params.entrepriseId) : null;

    // Espace d'administration de la plateforme (/admin)
    const enAdmin = !!useMatch({ path: "/admin", end: false });
    const adminMembre = profil ? profil.memberships.find((m) => m.role === "ADMIN_GENERAL") || null : null;

    // Identifiant de l'espace courant : celui de l'entreprise SAVora dans /admin, sinon l'entreprise de l'adresse
    const espaceId = enAdmin ? (adminMembre ? adminMembre.entreprise_id : null) : entrepriseId;

    // Les notifications se lisent par espace
    const suffixeEspace = espaceId ? `?entreprise=${espaceId}` : "";
    const lienNotifications = enAdmin ? "/admin/notifications" : entrepriseId ? `/entreprise/${entrepriseId}/notifications` : "/notifications";
    const lienProfil = enAdmin ? "/admin/profil" : entrepriseId ? `/entreprise/${entrepriseId}/profil` : "/profil";



    // Le tiroir se referme quand on change de page
    useEffect(() => {
        setMenuOuvert(false);
    }, [location.pathname]);
    const fermerMenu = useCallback(() => setMenuOuvert(false), []);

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

    // Recharge l'utilisateur et ses entreprises (après création d'une entreprise, par exemple)
    function actualiser() {
        api("/api/v1/auth/me").then(setProfil).catch(() => { });
    }

    // Une réponse qui arrive après un changement d'espace est ignorée
    const espaceRef = useRef(suffixeEspace);
    useEffect(() => {
        espaceRef.current = suffixeEspace;
    }, [suffixeEspace]);

    const chargerNotifications = useCallback(() => {
        const demande = suffixeEspace;
        api(`/api/v1/client/notifications${demande}`)
            .then((data) => {
                if (espaceRef.current === demande) setNotifications(data.notifications.map(versNotification));
            })
            .catch((e) => {
                if (e.status === 401) navigate("/connexion"); // session expirée
                else console.error("Erreur notifications :", e.status, e.message);
            });
    }, [navigate, suffixeEspace]);

    // Chargement à chaque changement d'espace, puis actualisation toutes les 30 secondes
    useEffect(() => {
        if (!profil) return;
        setNotifications([]); // on n'affiche jamais les notifications d'un autre espace
        chargerNotifications();
        const minuteur = setInterval(chargerNotifications, 30000);
        return () => clearInterval(minuteur);
    }, [profil, chargerNotifications]);

    async function deconnexion() {
        await api("/api/v1/auth/logout", { method: "POST" }).catch(() => { });
        navigate("/connexion");
    }

    async function toutMarquerLu() {
        try {
            await api(`/api/v1/client/notifications/read-all${suffixeEspace}`, { method: "POST" });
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

    // L'administrateur général a son propre espace : /entreprise/<SAVora> y renvoie
    if (!enAdmin && entrepriseId && profil.memberships.some((m) => m.entreprise_id === entrepriseId && m.role === "ADMIN_GENERAL")) {
        return <Navigate to="/admin" replace />;
    }

    if (enAdmin && !adminMembre) {
        return (
            <main className="p-lg flex flex-col gap-md">
                <p className="font-body text-body-md text-on-surface">Cet espace est réservé à l'administrateur général.</p>
                <Link to="/dashboard" className="font-label text-label-md text-primary hover:underline w-fit">
                    Retour à mon espace client
                </Link>
            </main>
        );
    }

    // Membre actif de l'entreprise de l'adresse (null dans l'espace client)
    const membreActif = entrepriseId
        ? profil.memberships.find((m) => m.entreprise_id === entrepriseId) || null
        : null;

    if (entrepriseId && !membreActif) {
        return (
            <main className="p-lg flex flex-col gap-md">
                <p className="font-body text-body-md text-on-surface">Vous n'avez pas accès à cette entreprise.</p>
                <Link to="/dashboard" className="font-label text-label-md text-primary hover:underline w-fit">
                    Retour à mon espace client
                </Link>
            </main>
        );
    }

    if (membreActif && membreActif.entreprise_statut !== "ACTIF") {
        return (
            <main className="p-lg flex flex-col gap-md max-w-[560px]">
                <h1 className="font-headline text-headline-md text-on-surface">Entreprise suspendue</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    L'accès à l'espace de « {membreActif.entreprise_nom} » est suspendu par l'administration de SAVora.
                    Vous pouvez toujours utiliser votre espace client.
                </p>
                <Link to="/dashboard" className="font-label text-label-md text-primary hover:underline w-fit">
                    Retour à mon espace client
                </Link>
            </main>
        );
    }

    const nbNonLues = notifications.filter((n) => !n.lue).length;

    return (
        <div className="min-h-screen flex bg-surface">
            <Sidebar
                nom={profil.user.nom}
                photo={profil.user.photo}
                onDeconnexion={deconnexion}
                liens={enAdmin ? liensAdmin : membreActif ? liensEntreprise(entrepriseId, membreActif.role) : liensClient}
                accueil={enAdmin ? "/admin" : membreActif ? `/entreprise/${entrepriseId}` : "/dashboard"}
                espace={
                    enAdmin
                        ? { nom: "Administration SAVora", role: "Administrateur général" }
                        : membreActif
                            ? { nom: membreActif.entreprise_nom, role: libellesRole[membreActif.role] || membreActif.role, logo: membreActif.entreprise_logo }
                            : null
                }
                ouvert={menuOuvert}
                onFermer={fermerMenu}
            />

            <div className="flex-1 flex flex-col min-w-0">
                <Header
                    utilisateur={profil.user}
                    memberships={profil.memberships}
                    entrepriseId={espaceId}
                    lienProfil={lienProfil}
                    nbNonLues={nbNonLues}
                    lienNotifications={lienNotifications}
                    onMenu={() => setMenuOuvert(true)}
                    onDeconnexion={deconnexion}
                />

                <div key={location.pathname} className="animate-entree flex-1 flex flex-col min-w-0" >
                    <Outlet
                        context={{
                            utilisateur: profil.user,
                            memberships: profil.memberships,
                            notifications,
                            toutMarquerLu,
                            ouvrirNotification,
                            actualiser,
                            membreActif,
                        }}
                    />
                </div>
            </div>
        </div>
    );
}