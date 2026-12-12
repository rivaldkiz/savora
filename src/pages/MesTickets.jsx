import { useState } from "react";
import { Link } from "react-router";
import TicketCard from "../components/dashboard/TicketCard";
import useApi from "../hooks/useApi";
import { versCarteTicket } from "../lib/adapters";

/**
 * MesTickets
 * Liste des tickets du client, avec onglets par statut.
 */
const onglets = [
    { id: "tous", libelle: "Tous", statuts: null },
    { id: "en-cours", libelle: "En cours", statuts: ["OUVERT", "EN_COURS", "EN_ATTENTE_CLIENT"] },
    { id: "resolus", libelle: "Résolus", statuts: ["RESOLU"] },
    { id: "clotures", libelle: "Clôturés", statuts: ["CLOTURE"] },
];

export default function MesTickets() {
    const { data, chargement, erreur } = useApi("/api/v1/client/tickets");
    const [ongletActif, setOngletActif] = useState("tous");

    const tickets = data ? data.tickets : [];
    const filtres = (onglet) => (onglet.statuts ? tickets.filter((t) => onglet.statuts.includes(t.statut)) : tickets);
    const affiches = filtres(onglets.find((o) => o.id === ongletActif));

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-wrap items-center justify-between gap-md">
                <div className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Mes tickets</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        Suivez l'avancement de vos réclamations.
                    </p>
                </div>
                <Link
                    to="/mes-tickets/nouveau"
                    className="shrink-0 inline-flex items-center justify-center gap-sm px-lg py-sm rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                    <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                        add
                    </span>
                    <span>Nouveau ticket</span>
                </Link>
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
                            className={`px-md py-sm font-label text-label-lg border-b-2 -mb-px transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${actif
                                    ? "border-primary text-primary"
                                    : "border-transparent text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            {onglet.libelle}{" "}
                            <span className="font-body text-body-sm tabular-nums">({filtres(onglet).length})</span>
                        </button>
                    );
                })}
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}

            {!chargement && !erreur && affiches.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucun ticket dans cette catégorie.</p>
            )}

            <div className="flex flex-col gap-lg">
                {affiches.map((t) => (
                    <TicketCard key={t.id} ticket={versCarteTicket(t)} />
                ))}
            </div>
        </main>
    );
}