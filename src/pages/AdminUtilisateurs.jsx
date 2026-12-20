import { useState } from "react";
import BarreFiltres from "../components/admin/BarreFiltres";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { dateCourte, initiales } from "../lib/format";
import Avatar from "../components/Avatar";

/**
 * AdminUtilisateurs
 * Comptes de la plateforme : recherche, désactivation et réactivation.
 */
export default function AdminUtilisateurs() {
    const { data, chargement, erreur, recharger } = useApi("/api/v1/admin/utilisateurs");
    const [recherche, setRecherche] = useState("");
    const [onglet, setOnglet] = useState("actifs");
    const [message, setMessage] = useState({ texte: "", erreur: false });

    const utilisateurs = data ? data.utilisateurs : [];
    const terme = recherche.trim().toLowerCase();
    const correspondants = utilisateurs.filter(
        (u) => !terme || u.nom.toLowerCase().includes(terme) || u.email.toLowerCase().includes(terme)
    );
    const filtres = { actifs: (u) => u.statut === "ACTIF", desactives: (u) => u.statut !== "ACTIF", tous: () => true };
    const onglets = [
        { id: "actifs", libelle: "Actifs", nombre: correspondants.filter(filtres.actifs).length },
        { id: "desactives", libelle: "Désactivés", nombre: correspondants.filter(filtres.desactives).length },
        { id: "tous", libelle: "Tous", nombre: correspondants.length },
    ];
    const affiches = correspondants.filter(filtres[onglet]);

    async function basculer(u) {
        const desactiver = u.statut === "ACTIF";
        if (desactiver && !window.confirm(`Désactiver le compte de ${u.nom} ? Il sera déconnecté immédiatement.`)) return;
        setMessage({ texte: "", erreur: false });
        try {
            const reponse = await api(`/api/v1/admin/utilisateurs/${u.id}/statut`, {
                method: "POST",
                body: JSON.stringify({ statut: desactiver ? "INACTIF" : "ACTIF" }),
            });
            setMessage({ texte: reponse.message, erreur: false });
        } catch (err) {
            setMessage({ texte: err.message, erreur: true });
        } finally {
            recharger();
        }
    }

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">Utilisateurs</h1>
                <p className="font-body text-body-md text-on-surface-variant">Tous les comptes de la plateforme.</p>
            </div>

            {message.texte && (
                <p
                    role={message.erreur ? "alert" : "status"}
                    className={`max-w-[920px] font-body text-body-sm p-sm rounded ${message.erreur ? "text-on-error-container bg-error-container" : "text-on-success-container bg-success-container"
                        }`}
                >
                    {message.texte}
                </p>
            )}

            <BarreFiltres
                recherche={recherche}
                onRecherche={setRecherche}
                placeholder="Nom ou adresse e-mail…"
                onglets={onglets}
                actif={onglet}
                onChange={setOnglet}
            />

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && affiches.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucun utilisateur dans cette catégorie.</p>
            )}

            <div className="flex flex-col gap-md max-w-[1000px]">
                {affiches.map((u) => (
                    <article
                        key={u.id}
                        className={`bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md ${u.statut === "ACTIF" ? "" : "opacity-70"
                            }`}
                    >
                        <div className="flex items-center gap-md min-w-0">
                            <span
                                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-secondary/20 text-primary font-label text-label-md font-semibold shrink-0"
                                aria-hidden="true"
                            >
                                {u.photo ? <Avatar nom={u.nom} photo={u.photo} classe="w-10 h-10 text-label-md" fond="bg-secondary/20 text-primary" /> : initiales(u.nom)}
                            </span>
                            <div className="flex flex-col min-w-0">
                                <span className="font-label text-label-md text-on-surface">
                                    {u.nom}
                                    {u.est_admin_general && (
                                        <span className="ml-sm px-sm py-xs rounded-full bg-primary text-on-primary font-label text-label-sm">
                                            Administrateur général
                                        </span>
                                    )}
                                </span>
                                <span className="font-body text-body-sm text-on-surface-variant truncate">
                                    {[u.email, u.telephone].filter(Boolean).join(" · ")}
                                </span>
                                <span className="font-body text-body-sm text-on-surface-variant">
                                    Inscrit le {dateCourte(u.created_at)} · membre de {u.entreprises} entreprise{u.entreprises > 1 ? "s" : ""}
                                </span>
                            </div>
                        </div>
                        {!u.est_admin_general && (
                            <button
                                type="button"
                                onClick={() => basculer(u)}
                                className={`inline-flex items-center justify-center px-md py-xs rounded-md border font-label text-label-md focus-visible:outline-none focus-visible:ring-2 ${u.statut === "ACTIF"
                                    ? "border-error text-error-text bg-surface-container-lowest hover:bg-error-container/50 focus-visible:ring-error"
                                    : "border-primary text-primary bg-surface-container-lowest hover:bg-surface-container-low focus-visible:ring-primary"
                                    }`}
                            >
                                {u.statut === "ACTIF" ? "Désactiver" : "Réactiver"}
                            </button>
                        )}
                    </article>
                ))}
            </div>
        </main>
    );
}