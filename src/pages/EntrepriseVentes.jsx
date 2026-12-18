import { Link, useOutletContext, useParams } from "react-router";
import useApi from "../hooks/useApi";
import { dateCourte, montantFcfa } from "../lib/format";

/**
 * EntrepriseVentes
 * Liste des ventes enregistrées par l'entreprise. Réservée à l'administrateur.
 */
export default function EntrepriseVentes() {
    const { entrepriseId } = useParams();
    const { membreActif } = useOutletContext();
    const { data, chargement, erreur } = useApi(`/api/v1/entreprises/${entrepriseId}/ventes`);

    if (membreActif.role !== "ADMIN_ENTREPRISE") {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-on-surface">
                    Seul l'administrateur de l'entreprise peut gérer les ventes.
                </p>
            </main>
        );
    }

    const ventes = data ? data.ventes : [];

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-wrap items-center justify-between gap-md">
                <div className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Ventes</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        Chaque vente crée les biens du client et leurs garanties.
                    </p>
                </div>
                <Link
                    to={`/entreprise/${entrepriseId}/ventes/nouvelle`}
                    className="shrink-0 inline-flex items-center justify-center gap-sm px-lg py-sm rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                    <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                        add
                    </span>
                    <span>Nouvelle vente</span>
                </Link>
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && ventes.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucune vente enregistrée pour le moment.</p>
            )}

            <div className="flex flex-col gap-md max-w-[920px]">
                {ventes.map((v) => (
                    <Link
                        key={v.id}
                        to={`/entreprise/${entrepriseId}/ventes/${v.id}`}
                        className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md hover:border-primary/40 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <div className="flex flex-col gap-xs min-w-0">
                            <span className="font-label text-label-md text-on-surface">
                                {v.numero_facture ? `Facture ${v.numero_facture}` : `Vente n° ${v.id}`} · {dateCourte(v.date_achat)}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {v.client_nom || "Client"} · {v.client_email}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {v.nb_articles} article{v.nb_articles > 1 ? "s" : ""} sur {v.nb_lignes} ligne{v.nb_lignes > 1 ? "s" : ""}
                            </span>
                        </div>
                        <div className="flex flex-col items-end gap-xs">
                            <span className="font-label text-label-lg text-primary tabular-nums">{montantFcfa(v.montant_total)}</span>
                            {v.en_attente && (
                                <span className="px-sm py-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                                    Client sans compte
                                </span>
                            )}
                        </div>
                    </Link>
                ))}
            </div>
        </main>
    );
}