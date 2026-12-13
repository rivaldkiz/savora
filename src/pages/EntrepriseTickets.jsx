import { useState } from "react";
import { Link, useOutletContext, useParams } from "react-router";
import useApi from "../hooks/useApi";
import {
    couleursPriorite,
    couleursStatut,
    libellesPriorite,
    libellesStatutEquipe,
} from "../lib/constantes";
import { ilYa } from "../lib/format";

/**
 * EntrepriseTickets
 * Liste des tickets de l'entreprise : onglets par état et recherche.
 * Un technicien ne voit que les tickets qui lui sont affectés (le serveur le garantit).
 */
const onglets = [
    { id: "a-traiter", libelle: "À traiter", filtre: (t) => t.statut === "OUVERT" },
    { id: "en-cours", libelle: "En cours", filtre: (t) => ["EN_COURS", "EN_ATTENTE_CLIENT"].includes(t.statut) },
    { id: "resolus", libelle: "Résolus", filtre: (t) => t.statut === "RESOLU" },
    { id: "clotures", libelle: "Clôturés", filtre: (t) => t.statut === "CLOTURE" },
    { id: "tous", libelle: "Tous", filtre: () => true },
];

export default function EntrepriseTickets() {
    const { entrepriseId } = useParams();
    const { membreActif } = useOutletContext();
    const { data, chargement, erreur } = useApi(`/api/v1/entreprises/${entrepriseId}/tickets`);

    const estTechnicien = membreActif.role === "TECHNICIEN";
    const [ongletActif, setOngletActif] = useState(estTechnicien ? "en-cours" : "a-traiter");
    const [recherche, setRecherche] = useState("");

    const tickets = data ? data.tickets : [];
    const terme = recherche.trim().toLowerCase();
    const correspondants = tickets.filter(
        (t) =>
            !terme ||
            t.reference.toLowerCase().includes(terme) ||
            t.titre.toLowerCase().includes(terme) ||
            t.client_nom.toLowerCase().includes(terme) ||
            (t.bien_nom || "").toLowerCase().includes(terme)
    );
    const dansOnglet = (onglet) => correspondants.filter(onglet.filtre);
    const affiches = dansOnglet(onglets.find((o) => o.id === ongletActif));

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">{estTechnicien ? "Mes tickets" : "Tickets"}</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    {estTechnicien
                        ? "Les tickets qui vous sont affectés."
                        : "Les réclamations de vos clients : prenez-les en charge, suivez-les et résolvez-les."}
                </p>
            </div>

            {/* Recherche */}
            <div className="relative w-full max-w-[420px]">
                <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-md top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                >
                    search
                </span>
                <input
                    type="search"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                    placeholder="Référence, titre, client, produit…"
                    aria-label="Rechercher un ticket"
                    className="w-full pl-2xl pr-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
            </div>

            {/* Onglets */}
            <div role="tablist" aria-label="Filtrer les tickets" className="flex flex-wrap gap-sm border-b border-outline-variant">
                {onglets.map((onglet) => {
                    const actif = onglet.id === ongletActif;
                    return (
                        <button
                            key={onglet.id}
                            type="button"
                            role="tab"
                            aria-selected={actif}
                            onClick={() => setOngletActif(onglet.id)}
                            className={`px-md py-sm font-label text-label-lg border-b-2 -mb-px transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${actif ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            {onglet.libelle}{" "}
                            <span className="font-body text-body-sm tabular-nums">({dansOnglet(onglet).length})</span>
                        </button>
                    );
                })}
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && affiches.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucun ticket dans cette catégorie.</p>
            )}

            <div className="flex flex-col gap-md">
                {affiches.map((t) => (
                    <Link
                        key={t.id}
                        to={`/entreprise/${entrepriseId}/tickets/${t.id}`}
                        className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md hover:border-primary/40 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <div className="flex flex-col gap-xs min-w-0">
                            <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                                {t.reference} · {t.categorie} · {ilYa(t.created_at)}
                            </span>
                            <span className="font-headline text-headline-sm text-primary">{t.titre}</span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {t.client_nom}
                                {t.bien_nom && ` · ${t.bien_nom}`}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-sm">
                            <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursPriorite[t.priorite]}`}>
                                {libellesPriorite[t.priorite] || t.priorite}
                            </span>
                            <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursStatut[t.statut]}`}>
                                {libellesStatutEquipe[t.statut]}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {t.agent_nom ? `Affecté à ${t.agent_nom}` : "Non affecté"}
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </main>
    );
}