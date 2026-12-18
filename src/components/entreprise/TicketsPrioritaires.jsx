import { useState } from "react";
import { Link } from "react-router";
import { api } from "../../lib/api";
import { couleursPriorite, libellesPriorite, libellesRole } from "../../lib/constantes";
import { ilYa } from "../../lib/format";

/**
 * TicketsPrioritaires
 * Courte liste de tickets avec, pour l'équipe, une affectation rapide.
 * Props : entrepriseId, titre, tickets, membres (pour l'affectation), peutAffecter, onAffecte, vide
 */
function Ligne({ entrepriseId, ticket, membres, peutAffecter, onAffecte }) {
    const [membreId, setMembreId] = useState("");
    const [erreur, setErreur] = useState("");
    const [enCours, setEnCours] = useState(false);

    async function affecter() {
        setErreur("");
        setEnCours(true);
        try {
            await api(`/api/v1/entreprises/${entrepriseId}/tickets/${ticket.id}/affecter`, {
                method: "POST",
                body: JSON.stringify({ membre_id: Number(membreId) }),
            });
            onAffecte(); // le ticket quitte la liste
        } catch (err) {
            setErreur(err.data?.errors ? Object.values(err.data.errors)[0] : err.message);
        } finally {
            setEnCours(false);
        }
    }

    return (
        <li className="flex flex-col gap-sm p-md">
            <div className="flex flex-wrap items-start justify-between gap-sm">
                <div className="flex flex-col min-w-0">
                    <Link
                        to={`/entreprise/${entrepriseId}/tickets/${ticket.id}`}
                        className="font-label text-label-md text-primary hover:underline"
                    >
                        {ticket.reference} · {ticket.titre}
                    </Link>
                    <span className="font-body text-body-sm text-on-surface-variant">
                        {ticket.client_nom}
                        {ticket.bien_nom && ` · ${ticket.bien_nom}`} · {ilYa(ticket.created_at)}
                    </span>
                </div>
                <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursPriorite[ticket.priorite]}`}>
                    {libellesPriorite[ticket.priorite] || ticket.priorite}
                </span>
            </div>

            {peutAffecter && (
                <div className="flex flex-wrap gap-sm">
                    <select
                        aria-label={`Affecter ${ticket.reference}`}
                        value={membreId}
                        onChange={(e) => setMembreId(e.target.value)}
                        className="min-w-[180px] flex-1 px-sm py-xs rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    >
                        <option value="">Affecter à…</option>
                        {membres.map((m) => (
                            <option key={m.id} value={m.id}>
                                {`${m.nom} · ${libellesRole[m.role] || m.role}${m.en_cours !== undefined ? ` · ${m.en_cours} en cours` : ""}`}
                            </option>

                        ))}
                    </select>
                    <button
                        type="button"
                        disabled={!membreId || enCours}
                        onClick={affecter}
                        className="inline-flex items-center justify-center px-md py-xs rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Affecter
                    </button>
                </div>
            )}
            {erreur && <span className="font-body text-body-sm text-error-text">{erreur}</span>}
        </li>
    );
}

export default function TicketsPrioritaires({ entrepriseId, titre, tickets, membres, peutAffecter, onAffecte, vide }) {
    return (
        <section className="flex flex-col gap-md">
            <div className="flex items-center justify-between gap-md">
                <h2 className="font-headline text-headline-md text-primary">{titre}</h2>
                <Link to={`/entreprise/${entrepriseId}/tickets`} className="font-label text-label-md text-primary hover:underline">
                    Voir tout
                </Link>
            </div>

            {tickets.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant">{vide}</p>
            ) : (
                <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                    {tickets.map((t) => (
                        <Ligne
                            key={t.id}
                            entrepriseId={entrepriseId}
                            ticket={t}
                            membres={membres}
                            peutAffecter={peutAffecter}
                            onAffecte={onAffecte}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
}