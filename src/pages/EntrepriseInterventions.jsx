import { useState } from "react";
import { Link, useOutletContext, useParams } from "react-router";
import useApi from "../hooks/useApi";
import { couleursIntervention, libellesIntervention } from "../lib/constantes";
import { heureLisible, jourLisible } from "../lib/format";

/**
 * EntrepriseInterventions
 * Interventions de l'entreprise (ou du technicien connecté), groupées par jour.
 */
const onglets = [
    { id: "a-venir", libelle: "À venir", filtre: (i) => ["PLANIFIEE", "EN_COURS"].includes(i.statut), croissant: true },
    { id: "terminees", libelle: "Terminées", filtre: (i) => i.statut === "TERMINEE", croissant: false },
    { id: "annulees", libelle: "Annulées", filtre: (i) => i.statut === "ANNULEE", croissant: false },
    { id: "toutes", libelle: "Toutes", filtre: () => true, croissant: false },
];

export default function EntrepriseInterventions() {
    const { entrepriseId } = useParams();
    const { membreActif } = useOutletContext();
    const { data, chargement, erreur } = useApi(`/api/v1/entreprises/${entrepriseId}/interventions`);

    const [ongletActif, setOngletActif] = useState("a-venir");
    const [recherche, setRecherche] = useState("");

    const estTechnicien = membreActif.role === "TECHNICIEN";
    const interventions = data ? data.interventions : [];
    const terme = recherche.trim().toLowerCase();
    const correspondantes = interventions.filter(
        (i) =>
            !terme ||
            i.reference.toLowerCase().includes(terme) ||
            i.titre.toLowerCase().includes(terme) ||
            i.client_nom.toLowerCase().includes(terme) ||
            i.technicien_nom.toLowerCase().includes(terme) ||
            i.type.toLowerCase().includes(terme)
    );
    const dansOnglet = (onglet) => correspondantes.filter(onglet.filtre);

    // Tri par date puis regroupement par jour
    const onglet = onglets.find((o) => o.id === ongletActif);
    const cle = (i) => i.date_debut || "9999-12-31 00:00:00";
    const triees = [...dansOnglet(onglet)].sort((a, b) =>
        onglet.croissant ? cle(a).localeCompare(cle(b)) : cle(b).localeCompare(cle(a))
    );
    const groupes = [];
    triees.forEach((i) => {
        const jour = i.date_debut ? i.date_debut.slice(0, 10) : "";
        const dernier = groupes[groupes.length - 1];
        if (dernier && dernier.jour === jour) dernier.items.push(i);
        else groupes.push({ jour, exemple: i, items: [i] });
    });

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">
                    {estTechnicien ? "Mes interventions" : "Interventions"}
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    {estTechnicien
                        ? "Les interventions qui vous sont confiées. Pour en planifier une, ouvrez un de vos tickets."
                        : "Planning des interventions techniques. Pour en planifier une, ouvrez un ticket."}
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
                    placeholder="Ticket, client, technicien, type…"
                    aria-label="Rechercher une intervention"
                    className="w-full pl-2xl pr-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
            </div>

            {/* Onglets */}
            <div role="tablist" aria-label="Filtrer les interventions" className="flex flex-wrap gap-sm border-b border-outline-variant">
                {onglets.map((o) => {
                    const actif = o.id === ongletActif;
                    return (
                        <button
                            key={o.id}
                            type="button"
                            role="tab"
                            aria-selected={actif}
                            onClick={() => setOngletActif(o.id)}
                            className={`px-md py-sm font-label text-label-lg border-b-2 -mb-px transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${actif ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            {o.libelle} <span className="font-body text-body-sm tabular-nums">({dansOnglet(o).length})</span>
                        </button>
                    );
                })}
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && groupes.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucune intervention dans cette catégorie.</p>
            )}

            <div className="flex flex-col gap-lg max-w-[920px]">
                {groupes.map((groupe) => (
                    <section key={groupe.jour || "sans-date"} className="flex flex-col gap-sm">
                        <h2 className="font-headline text-headline-sm text-primary capitalize">
                            {groupe.jour ? jourLisible(groupe.exemple.date_debut) : "Sans date"}
                        </h2>

                        {groupe.items.map((i) => (
                            <Link
                                key={i.id}
                                to={`/entreprise/${entrepriseId}/interventions/${i.id}`}
                                className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md hover:border-primary/40 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                <div className="flex items-center gap-md min-w-0">
                                    <span className="font-label text-label-lg text-primary tabular-nums w-[64px] shrink-0">
                                        {i.date_debut ? heureLisible(i.date_debut) : "—"}
                                    </span>
                                    <div className="flex flex-col min-w-0">
                                        <span className="font-headline text-headline-sm text-primary">{i.type}</span>
                                        <span className="font-body text-body-sm text-on-surface-variant">
                                            {i.reference} · {i.titre}
                                        </span>
                                        <span className="font-body text-body-sm text-on-surface-variant">
                                            {i.client_nom}
                                            {i.bien_nom && ` · ${i.bien_nom}`}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-sm">
                                    <span className="font-body text-body-sm text-on-surface-variant">{i.technicien_nom}</span>
                                    <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursIntervention[i.statut]}`}>
                                        {libellesIntervention[i.statut]}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </section>
                ))}
            </div>
        </main>
    );
}