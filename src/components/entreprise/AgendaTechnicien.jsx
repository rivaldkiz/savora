import { useState } from "react";
import { Link } from "react-router";
import { api } from "../../lib/api";
import { couleursIntervention, libellesIntervention } from "../../lib/constantes";
import { dateHeure, heureLisible } from "../../lib/format";

/**
 * AgendaTechnicien
 * Interventions du technicien, groupées : en retard, aujourd'hui, 7 prochains jours, sans date.
 * Props : entrepriseId, interventions, onChange (rechargement après une action)
 */
const sections = [
    { cle: "retard", titre: "En retard", vide: null, alerte: true },
    { cle: "aujourdhui", titre: "Aujourd'hui", vide: "Aucune intervention prévue aujourd'hui." },
    { cle: "a_venir", titre: "Les 7 prochains jours", vide: "Rien de prévu pour les prochains jours." },
    { cle: "sans_date", titre: "Sans date", vide: null },
];

function Ligne({ entrepriseId, intervention: i, onChange }) {
    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState("");
    const lien = `/entreprise/${entrepriseId}/interventions/${i.id}`;

    async function demarrer() {
        setErreur("");
        setEnCours(true);
        try {
            await api(`/api/v1/entreprises/${entrepriseId}/interventions/${i.id}/statut`, {
                method: "POST",
                body: JSON.stringify({ statut: "EN_COURS" }),
            });
            onChange();
        } catch (err) {
            setErreur(err.message);
        } finally {
            setEnCours(false);
        }
    }

    const heure =
        i.groupe === "aujourdhui" && i.date_debut ? heureLisible(i.date_debut) : i.date_debut ? dateHeure(i.date_debut) : "—";

    return (
        <li className="flex flex-col gap-sm p-md">
            <div className="flex flex-wrap items-start justify-between gap-sm">
                <div className="flex items-start gap-md min-w-0">
                    <span className="font-label text-label-lg text-primary tabular-nums w-[78px] shrink-0">{heure}</span>
                    <div className="flex flex-col min-w-0">
                        <Link to={lien} className="font-label text-label-md text-primary hover:underline">
                            {i.type} · {i.reference}
                        </Link>
                        <span className="font-body text-body-sm text-on-surface-variant">{i.titre}</span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                            {i.client_nom}
                            {i.client_telephone && (
                                <>
                                    {" · "}
                                    <a href={`tel:${i.client_telephone}`} className="text-primary hover:underline">
                                        {i.client_telephone}
                                    </a>
                                </>
                            )}
                            {i.bien_nom && ` · ${i.bien_nom}`}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-sm">
                    {i.statut === "EN_COURS" && !i.resultat_renseigne && (
                        <span className="px-sm py-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                            Résultat à renseigner
                        </span>
                    )}
                    <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursIntervention[i.statut]}`}>
                        {libellesIntervention[i.statut]}
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap gap-sm">
                {i.statut === "PLANIFIEE" && (
                    <button
                        type="button"
                        disabled={enCours}
                        onClick={demarrer}
                        className="inline-flex items-center justify-center px-md py-xs rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Démarrer
                    </button>
                )}
                <Link
                    to={lien}
                    className="inline-flex items-center justify-center px-md py-xs rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                    {i.statut === "EN_COURS" ? "Renseigner et terminer" : "Ouvrir"}
                </Link>
            </div>
            {erreur && <span className="font-body text-body-sm text-error-text">{erreur}</span>}
        </li>
    );
}

export default function AgendaTechnicien({ entrepriseId, interventions, onChange }) {
    return (
        <div className="flex flex-col gap-xl">
            {sections.map((s) => {
                const liste = interventions.filter((i) => i.groupe === s.cle);
                if (liste.length === 0 && !s.vide) return null;

                return (
                    <section key={s.cle} className="flex flex-col gap-md">
                        <h2 className={`font-headline text-headline-md ${s.alerte ? "text-error-text" : "text-primary"}`}>
                            {s.titre}
                        </h2>
                        {liste.length === 0 ? (
                            <p className="font-body text-body-md text-on-surface-variant">{s.vide}</p>
                        ) : (
                            <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                                {liste.map((i) => (
                                    <Ligne key={i.id} entrepriseId={entrepriseId} intervention={i} onChange={onChange} />
                                ))}
                            </ul>
                        )}
                    </section>
                );
            })}
        </div>
    );
}