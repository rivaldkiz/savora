import { libellesRole } from "../../lib/constantes";
import { initiales } from "../../lib/format";
import Avatar from "../Avatar"

/**
 * ActiviteEquipe
 * Charge de travail de chaque membre actif : tickets et interventions.
 * Props : equipe
 */
export default function ActiviteEquipe({ equipe }) {
    return (
        <section className="flex flex-col gap-md">
            <h2 className="font-headline text-headline-md text-primary">Activité de l'équipe</h2>

            <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                {equipe.map((m) => {
                    const technicien = m.role === "TECHNICIEN";
                    return (
                        <li key={m.id} className="flex flex-wrap items-center justify-between gap-md p-md">
                            <div className="flex items-center gap-md min-w-0">
                                <span
                                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-secondary/20 text-primary font-label text-label-sm font-semibold shrink-0"
                                    aria-hidden="true"
                                >
                                    {m.photo ? <Avatar nom={m.nom} photo={m.photo} classe="w-9 h-9 text-label-sm" fond="bg-secondary/20 text-primary" /> : initiales(m.nom)}
                                </span>
                                <div className="flex flex-col min-w-0">
                                    <span className="font-label text-label-md text-on-surface">{m.nom}</span>
                                    <span className="font-body text-body-sm text-on-surface-variant">{libellesRole[m.role] || m.role}</span>
                                </div>
                            </div>

                            <dl className="flex flex-wrap gap-lg font-body text-body-sm text-on-surface-variant">
                                <div className="flex flex-col">
                                    <dt>Tickets en cours</dt>
                                    <dd className="font-label text-label-lg text-on-surface tabular-nums">{m.en_cours}</dd>
                                </div>
                                <div className="flex flex-col">
                                    <dt>Résolus (30 j)</dt>
                                    <dd className="font-label text-label-lg text-on-surface tabular-nums">{m.resolus_30j}</dd>
                                </div>
                                <div className="flex flex-col">
                                    <dt>Interventions à venir</dt>
                                    <dd className="font-label text-label-lg text-on-surface tabular-nums">
                                        {technicien ? m.interventions_a_venir : "—"}
                                    </dd>
                                </div>
                                <div className="flex flex-col">
                                    <dt>Terminées (30 j)</dt>
                                    <dd className="font-label text-label-lg text-on-surface tabular-nums">
                                        {technicien ? m.interventions_terminees : "—"}
                                    </dd>
                                </div>
                            </dl>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}