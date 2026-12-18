import { useState } from "react";
import BarreFiltres from "../components/admin/BarreFiltres";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { dateCourte } from "../lib/format";

/**
 * AdminEntreprises
 * Entreprises de la plateforme : recherche, suspension et réactivation.
 */
export default function AdminEntreprises() {
    const { data, chargement, erreur, recharger } = useApi("/api/v1/admin/entreprises");
    const [recherche, setRecherche] = useState("");
    const [onglet, setOnglet] = useState("actives");
    const [message, setMessage] = useState({ texte: "", erreur: false });

    const entreprises = data ? data.entreprises : [];
    const terme = recherche.trim().toLowerCase();
    const correspondantes = entreprises.filter(
        (e) =>
            !terme ||
            e.nom.toLowerCase().includes(terme) ||
            (e.ville || "").toLowerCase().includes(terme) ||
            (e.admin_nom || "").toLowerCase().includes(terme) ||
            (e.admin_email || "").toLowerCase().includes(terme)
    );
    const filtres = {
        actives: (e) => e.statut === "ACTIF",
        suspendues: (e) => e.statut !== "ACTIF",
        toutes: () => true,
    };
    const onglets = [
        { id: "actives", libelle: "Actives", nombre: correspondantes.filter(filtres.actives).length },
        { id: "suspendues", libelle: "Suspendues", nombre: correspondantes.filter(filtres.suspendues).length },
        { id: "toutes", libelle: "Toutes", nombre: correspondantes.length },
    ];
    const affichees = correspondantes.filter(filtres[onglet]);

    async function basculer(e) {
        const suspendre = e.statut === "ACTIF";
        if (
            suspendre &&
            !window.confirm(`Suspendre « ${e.nom} » ? Ses membres ne pourront plus accéder à l'espace de l'entreprise.`)
        )
            return;
        setMessage({ texte: "", erreur: false });
        try {
            const reponse = await api(`/api/v1/admin/entreprises/${e.id}/statut`, {
                method: "POST",
                body: JSON.stringify({ statut: suspendre ? "SUSPENDU" : "ACTIF" }),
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
                <h1 className="font-headline text-headline-lg text-primary">Entreprises</h1>
                <p className="font-body text-body-md text-on-surface-variant">Les entreprises inscrites sur la plateforme.</p>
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
                placeholder="Entreprise, ville, administrateur…"
                onglets={onglets}
                actif={onglet}
                onChange={setOnglet}
            />

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && affichees.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucune entreprise dans cette catégorie.</p>
            )}

            <div className="flex flex-col gap-md max-w-[1000px]">
                {affichees.map((e) => (
                    <article
                        key={e.id}
                        className={`bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md ${e.statut === "ACTIF" ? "" : "opacity-80"
                            }`}
                    >
                        <div className="flex flex-col gap-xs min-w-0">
                            <div className="flex flex-wrap items-center gap-sm">
                                <h2 className="font-headline text-headline-sm text-primary">{e.nom}</h2>
                                {e.statut !== "ACTIF" && (
                                    <span className="px-sm py-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm">
                                        Suspendue
                                    </span>
                                )}
                            </div>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {e.ville || "—"} · inscrite le {dateCourte(e.created_at)}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                Administrateur : {e.admin_nom || "—"}
                                {e.admin_email && ` · ${e.admin_email}`}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                Plan {e.plan_nom || "aucun"}
                                {e.abonnement_fin && ` jusqu'au ${dateCourte(e.abonnement_fin)}`} · {e.membres} membre{e.membres > 1 ? "s" : ""} ·{" "}
                                {e.tickets} ticket{e.tickets > 1 ? "s" : ""} · {e.ventes} vente{e.ventes > 1 ? "s" : ""}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => basculer(e)}
                            className={`inline-flex items-center justify-center px-md py-sm rounded-md border font-label text-label-md focus-visible:outline-none focus-visible:ring-2 ${e.statut === "ACTIF"
                                    ? "border-error text-error-text bg-surface-container-lowest hover:bg-error-container/50 focus-visible:ring-error"
                                    : "border-primary text-primary bg-surface-container-lowest hover:bg-surface-container-low focus-visible:ring-primary"
                                }`}
                        >
                            {e.statut === "ACTIF" ? "Suspendre" : "Réactiver"}
                        </button>
                    </article>
                ))}
            </div>
        </main>
    );
}