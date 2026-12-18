import { Link } from "react-router";
import { dateCourte } from "../../lib/format";

/**
 * BandeauAbonnement
 * Plan de l'entreprise, membres utilisés et échéance. Devient orange quand il faut agir.
 * Props : entrepriseId, abonnement (peut être null)
 */
export default function BandeauAbonnement({ entrepriseId, abonnement }) {
    const lien = `/entreprise/${entrepriseId}/abonnement`;

    if (!abonnement) {
        return (
            <section
                role="alert"
                className="bg-warning-container text-on-warning-container rounded-lg p-md flex flex-wrap items-center justify-between gap-md"
            >
                <span className="font-body text-body-md">Aucun abonnement actif pour cette entreprise.</span>
                <Link to={lien} className="font-label text-label-md text-primary hover:underline">
                    Voir les plans
                </Link>
            </section>
        );
    }

    const gratuit = abonnement.prix <= 0;
    const max = abonnement.max_utilisateurs;
    const alerte = abonnement.en_attente > 0 || (!gratuit && abonnement.jours_restants <= 15);

    const details = [
        `${abonnement.membres_actifs} membre${abonnement.membres_actifs > 1 ? "s" : ""}${max !== null ? ` sur ${max}` : ""}`,
        gratuit ? "renouvelé chaque mois" : `expire le ${dateCourte(abonnement.date_fin)}`,
    ];
    if (abonnement.en_attente > 0) details.push("paiement en attente");

    return (
        <section
            className={`rounded-lg p-md flex flex-wrap items-center justify-between gap-md border ${alerte
                    ? "bg-warning-container text-on-warning-container border-transparent"
                    : "bg-surface-container-lowest text-on-surface border-outline-variant"
                }`}
        >
            <div className="flex items-center gap-md min-w-0">
                <span
                    className="w-10 h-10 rounded-full bg-secondary/15 text-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                >
                    <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
                </span>
                <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-md">Plan {abonnement.plan_nom}</span>
                    <span className="font-body text-body-sm opacity-80">{details.join(" · ")}</span>
                </div>
            </div>
            <Link to={lien} className="font-label text-label-md text-primary hover:underline shrink-0">
                Gérer l'abonnement
            </Link>
        </section>
    );
}