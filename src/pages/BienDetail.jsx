import { Link, useNavigate, useParams } from "react-router";
import useApi from "../hooks/useApi";
import { resumeGarantie, typesGarantie } from "../lib/adapters";
import { couleursStatut, libellesStatut } from "../lib/constantes";
import { dateCourte, dateLongue, ilYa } from "../lib/format";

/**
 * BienDetail
 * Détail d'un bien : produit, vendeur, garanties (couverture, conditions, exclusions), tickets liés.
 */

const couleurPastille = {
    success: "bg-success",
    warning: "bg-warning",
    error: "bg-error",
};

// Bloc de texte de garantie (couverture, conditions ou exclusions)
function Rubrique({ titre, texte }) {
    return (
        <div className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">{titre}</span>
            <p className="font-body text-body-sm text-on-surface-variant whitespace-pre-line">
                {texte || "Non précisé."}
            </p>
        </div>
    );
}

export default function BienDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data, chargement, erreur } = useApi(`/api/v1/client/biens/${id}`);

    if (chargement && !data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl flex flex-col gap-md">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
                <Link to="/mes-biens" className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Mes biens
                </Link>
            </main>
        );
    }

    const { bien, garanties, tickets } = data;
    const prixFormate = new Intl.NumberFormat("fr-FR").format(bien.prix);

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[860px] flex flex-col gap-lg">
                <Link to="/mes-biens" className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Mes biens
                </Link>

                {/* Produit */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <div className="flex flex-wrap items-start justify-between gap-md">
                        <div className="flex flex-col gap-xs">
                            <h1 className="font-headline text-headline-lg text-primary">{bien.nom}</h1>
                            <span className="font-label text-label-sm text-on-surface-variant">
                                {[bien.reference && `Réf. ${bien.reference}`, bien.marque, bien.modele].filter(Boolean).join(" · ")}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigate(`/mes-tickets/nouveau?bien=${bien.id}`)}
                            className="shrink-0 inline-flex items-center justify-center px-lg py-sm rounded-md bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        >
                            Déclarer un problème
                        </button>
                    </div>

                    {bien.description && <p className="font-body text-body-md text-on-surface">{bien.description}</p>}

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md font-body text-body-md pt-sm border-t border-outline-variant">
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Acheté le</dt>
                            <dd className="text-on-surface">{dateLongue(bien.date_achat)}</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Prix</dt>
                            <dd className="text-on-surface tabular-nums">{prixFormate} FCFA</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Facture</dt>
                            <dd className="text-on-surface">{bien.facture || "—"}</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Vendeur</dt>
                            <dd className="text-on-surface">
                                {bien.entreprise.nom}
                                {bien.entreprise.ville && ` · ${bien.entreprise.ville}`}
                            </dd>
                            {(bien.entreprise.telephone || bien.entreprise.email) && (
                                <dd className="text-on-surface-variant text-body-sm">
                                    {[bien.entreprise.telephone, bien.entreprise.email].filter(Boolean).join(" · ")}
                                </dd>
                            )}
                        </div>
                    </dl>
                </section>

                {/* Garanties */}
                <section className="flex flex-col gap-md">
                    <h2 className="font-headline text-headline-md text-primary">Garanties</h2>

                    {garanties.length === 0 && (
                        <p className="font-body text-body-md text-on-surface-variant">
                            Aucune garantie n'est enregistrée pour ce bien. Contactez {bien.entreprise.nom} si vous pensez qu'il
                            devrait en avoir une.
                        </p>
                    )}

                    {garanties.map((g) => {
                        const { etat, texte } = resumeGarantie(g);
                        return (
                            <article
                                key={g.id}
                                className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md"
                            >
                                <div className="flex flex-col gap-xs">
                                    <span className="font-headline text-headline-sm text-primary">{typesGarantie[g.type] || g.type}</span>
                                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                                        {dateCourte(g.date_debut)} → {dateCourte(g.date_fin)}
                                    </span>
                                </div>

                                <div
                                    className="w-full h-1.5 rounded-full bg-outline-variant overflow-hidden"
                                    role="progressbar"
                                    aria-valuenow={g.progression}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label="Progression de la garantie"
                                >
                                    <div className="h-full rounded-full bg-secondary" style={{ width: `${g.progression}%` }} />
                                </div>

                                <div className="flex items-center gap-sm font-label text-label-sm text-on-surface">
                                    <span className={`w-2 h-2 rounded-full shrink-0 ${couleurPastille[etat]}`} aria-hidden="true" />
                                    <span>{texte}</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-md pt-sm border-t border-outline-variant">
                                    <Rubrique titre="Ce qui est couvert" texte={g.couverture} />
                                    <Rubrique titre="Conditions" texte={g.conditions} />
                                    <Rubrique titre="Exclusions" texte={g.exclusions} />
                                </div>
                            </article>
                        );
                    })}
                </section>

                {/* Tickets liés */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Tickets liés à ce bien</h2>

                    {tickets.length === 0 && (
                        <p className="font-body text-body-md text-on-surface-variant">Aucun ticket pour ce bien.</p>
                    )}

                    {tickets.map((t) => (
                        <Link
                            key={t.id}
                            to={`/mes-tickets/${t.id}`}
                            className="flex flex-wrap items-center justify-between gap-sm p-md rounded-md bg-surface hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <div className="flex flex-col">
                                <span className="font-label text-label-md text-on-surface">{t.titre}</span>
                                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                                    {t.reference} · {ilYa(t.created_at)}
                                </span>
                            </div>
                            <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursStatut[t.statut]}`}>
                                {libellesStatut[t.statut]}
                            </span>
                        </Link>
                    ))}
                </section>
            </div>
        </main>
    );
}