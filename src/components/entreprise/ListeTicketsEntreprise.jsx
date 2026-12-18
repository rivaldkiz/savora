import { Link } from "react-router";
import { couleursPriorite, libellesPriorite } from "../../lib/constantes";

/**
 * ListeTicketsEntreprise
 * Courte liste de tickets avec une ligne de détail personnalisée.
 * Props : entrepriseId, titre, tickets, vide, details (fonction ticket -> texte)
 */
export default function ListeTicketsEntreprise({ entrepriseId, titre, tickets, vide, details }) {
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
                        <li key={t.id}>
                            <Link
                                to={`/entreprise/${entrepriseId}/tickets/${t.id}`}
                                className="flex flex-wrap items-center justify-between gap-sm p-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                            >
                                <div className="flex flex-col min-w-0">
                                    <span className="font-label text-label-md text-primary">
                                        {t.reference} · {t.titre}
                                    </span>
                                    <span className="font-body text-body-sm text-on-surface-variant">{details(t)}</span>
                                </div>
                                {t.priorite && t.priorite !== "NORMALE" && (
                                    <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursPriorite[t.priorite]}`}>
                                        {libellesPriorite[t.priorite] || t.priorite}
                                    </span>
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}