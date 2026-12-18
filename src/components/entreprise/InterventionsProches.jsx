import { Link } from "react-router";
import { couleursIntervention, libellesIntervention } from "../../lib/constantes";
import { dateHeure } from "../../lib/format";

/**
 * InterventionsProches
 * Interventions des 7 prochains jours, avec mise en évidence de celles en retard.
 * Props : entrepriseId, interventions
 */
export default function InterventionsProches({ entrepriseId, interventions }) {
    return (
        <section className="flex flex-col gap-md">
            <div className="flex items-center justify-between gap-md">
                <h2 className="font-headline text-headline-md text-primary">Interventions des 7 prochains jours</h2>
                <Link
                    to={`/entreprise/${entrepriseId}/interventions`}
                    className="font-label text-label-md text-primary hover:underline"
                >
                    Voir tout
                </Link>
            </div>

            {interventions.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant">Aucune intervention prévue cette semaine.</p>
            ) : (
                <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                    {interventions.map((i) => (
                        <li key={i.id}>
                            <Link
                                to={`/entreprise/${entrepriseId}/interventions/${i.id}`}
                                className="flex flex-wrap items-center justify-between gap-sm p-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                            >
                                <div className="flex flex-col min-w-0">
                                    <span className="font-label text-label-md text-on-surface">
                                        {i.type} · <span className="tabular-nums">{dateHeure(i.date_debut)}</span>
                                    </span>
                                    <span className="font-body text-body-sm text-on-surface-variant">
                                        {i.reference} · {i.client_nom} · {i.technicien_nom}
                                    </span>
                                </div>
                                <div className="flex items-center gap-sm">
                                    {i.en_retard && (
                                        <span className="px-sm py-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm">
                                            En retard
                                        </span>
                                    )}
                                    <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursIntervention[i.statut]}`}>
                                        {libellesIntervention[i.statut]}
                                    </span>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}