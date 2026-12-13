import { useState } from "react";
import { useOutletContext, useParams } from "react-router";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import {
    couleursPaiement,
    libellesModePaiement,
    libellesPaiement,
    scenariosPaiement,
} from "../lib/constantes";
import { dateCourte, montantFcfa } from "../lib/format";

/**
 * EntrepriseAbonnement
 * Plan actuel, choix d'un plan, paiement simulé et historique des paiements.
 * Réservée à l'administrateur de l'entreprise.
 */
export default function EntrepriseAbonnement() {
    const { entrepriseId } = useParams();
    const { membreActif } = useOutletContext();
    const base = `/api/v1/entreprises/${entrepriseId}/abonnement`;

    const { data, chargement, erreur, recharger } = useApi(base);

    const [planChoisi, setPlanChoisi] = useState(null);
    const [mode, setMode] = useState("ORANGE_MONEY");
    const [scenario, setScenario] = useState("SUCCES");
    const [enCours, setEnCours] = useState(false);
    const [resultat, setResultat] = useState(null); // { statut, message }
    const [erreurPaiement, setErreurPaiement] = useState("");

    if (membreActif.role !== "ADMIN_ENTREPRISE") {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-on-surface">
                    Seul l'administrateur de l'entreprise peut gérer l'abonnement.
                </p>
            </main>
        );
    }

    if (chargement && !data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
            </main>
        );
    }

    const { abonnement, en_attente: enAttente, plans, paiements, simulation, membres_actifs: membresActifs } = data;
    const max = abonnement?.max_utilisateurs ?? null;

    function ouvrirPaiement(plan) {
        setResultat(null);
        setErreurPaiement("");
        setPlanChoisi(plan);
    }

    // Reprise d'un paiement resté en attente
    function reessayer() {
        const plan = plans.find((p) => p.id === enAttente.plan_id);
        if (plan) ouvrirPaiement(plan);
    }

    async function payer() {
        setResultat(null);
        setErreurPaiement("");
        setEnCours(true);
        try {
            // 1) abonnement en attente (créé ou repris), 2) tentative de paiement
            const souscription = await api(`${base}/souscrire`, {
                method: "POST",
                body: JSON.stringify({ plan_id: planChoisi.id }),
            });
            const reponse = await api(`${base}/${souscription.abonnement_id}/payer`, {
                method: "POST",
                body: JSON.stringify({ mode_paiement: mode, scenario }),
            });
            setResultat(reponse);
            if (reponse.statut === "REUSSI") setPlanChoisi(null);
        } catch (err) {
            setErreurPaiement(err.data?.errors ? Object.values(err.data.errors)[0] : err.message);
        } finally {
            setEnCours(false);
            recharger();
        }
    }

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">Abonnement</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    Le plan de votre entreprise, ses limites et vos paiements.
                </p>
            </div>

            {/* Résultat du dernier paiement */}
            {resultat && (
                <div
                    role="status"
                    className={`max-w-[920px] flex items-start gap-sm p-md rounded-md font-body text-body-md ${resultat.statut === "REUSSI"
                            ? "bg-success-container text-on-success-container"
                            : resultat.statut === "ANNULE"
                                ? "bg-surface-container text-on-surface"
                                : "bg-error-container text-on-error-container"
                        }`}
                >
                    <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                        {resultat.statut === "REUSSI" ? "check_circle" : resultat.statut === "ANNULE" ? "cancel" : "error"}
                    </span>
                    <span>{resultat.message}</span>
                </div>
            )}

            {/* Plan actuel */}
            <section className="max-w-[920px] bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                    <h2 className="font-headline text-headline-sm text-primary">
                        Plan actuel : {abonnement ? abonnement.plan_nom : "aucun"}
                    </h2>
                    {abonnement && (
                        <span className="px-sm py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                            Actif
                        </span>
                    )}
                </div>

                {abonnement ? (
                    <>
                        <p className="font-body text-body-md text-on-surface-variant">
                            {abonnement.gratuit
                                ? "Plan gratuit, renouvelé automatiquement chaque mois."
                                : `Valable jusqu'au ${dateCourte(abonnement.date_fin)} (${abonnement.jours_restants} jour${abonnement.jours_restants > 1 ? "s" : ""
                                } restant${abonnement.jours_restants > 1 ? "s" : ""}).`}
                        </p>

                        <div className="flex flex-col gap-xs">
                            <span className="font-label text-label-md text-on-surface">
                                Membres : {membresActifs}
                                {max !== null ? ` sur ${max}` : " (illimité)"}
                            </span>
                            {max !== null && (
                                <div
                                    className="w-full max-w-[420px] h-1.5 rounded-full bg-outline-variant overflow-hidden"
                                    role="progressbar"
                                    aria-valuenow={membresActifs}
                                    aria-valuemin={0}
                                    aria-valuemax={max}
                                    aria-label="Membres utilisés"
                                >
                                    <div
                                        className={`h-full rounded-full ${membresActifs >= max ? "bg-warning" : "bg-secondary"}`}
                                        style={{ width: `${Math.min(100, (membresActifs / max) * 100)}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <p className="font-body text-body-md text-on-surface-variant">
                        Aucun abonnement actif pour le moment. Choisissez un plan ci-dessous.
                    </p>
                )}
            </section>

            {/* Paiement en attente */}
            {enAttente && !planChoisi && (
                <section className="max-w-[920px] bg-warning-container text-on-warning-container rounded-lg p-md flex flex-wrap items-center justify-between gap-md">
                    <span className="font-body text-body-md">
                        Un paiement est en attente pour le plan « {enAttente.plan_nom} » ({montantFcfa(enAttente.montant)}).
                    </span>
                    <button
                        type="button"
                        onClick={reessayer}
                        className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        Reprendre le paiement
                    </button>
                </section>
            )}

            {/* Plans */}
            <section className="flex flex-col gap-md">
                <h2 className="font-headline text-headline-md text-primary">Plans disponibles</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch max-w-[1100px]">
                    {plans.map((plan) => {
                        const actuel = abonnement && abonnement.plan_code === plan.code;
                        const gratuit = plan.prix <= 0;
                        return (
                            <article
                                key={plan.id}
                                className={`bg-surface-container-lowest border rounded-lg shadow-sm p-lg flex flex-col justify-between gap-md ${actuel ? "border-primary" : "border-outline-variant"
                                    }`}
                            >
                                <div className="flex flex-col gap-md">
                                    <div className="flex flex-col gap-xs">
                                        <div className="flex items-center justify-between gap-sm">
                                            <h3 className="font-headline text-headline-sm text-primary">{plan.nom}</h3>
                                            {actuel && (
                                                <span className="px-sm py-xs rounded-full bg-secondary/15 text-primary font-label text-label-sm">
                                                    Plan actuel
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-headline text-headline-lg text-primary tabular-nums">
                                            {gratuit ? "Gratuit" : montantFcfa(plan.prix)}
                                            {!gratuit && (
                                                <span className="font-body text-body-sm text-on-surface-variant">
                                                    {" "}
                                                    / {plan.duree_mois > 1 ? `${plan.duree_mois} mois` : "mois"}
                                                </span>
                                            )}
                                        </span>
                                        {plan.description && (
                                            <p className="font-body text-body-sm text-on-surface-variant">{plan.description}</p>
                                        )}
                                    </div>

                                    <ul className="flex flex-col gap-sm">
                                        {plan.fonctionnalites.map((f) => (
                                            <li key={f} className="flex items-start gap-sm font-body text-body-sm text-on-surface">
                                                <span
                                                    className="material-symbols-outlined text-[18px] text-secondary shrink-0"
                                                    aria-hidden="true"
                                                >
                                                    check
                                                </span>
                                                <span>{f}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {gratuit ? (
                                    <span className="font-body text-body-sm text-on-surface-variant">Inclus dans toutes les entreprises.</span>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={enCours}
                                        onClick={() => ouvrirPaiement(plan)}
                                        className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {actuel ? "Renouveler" : "Choisir ce plan"}
                                    </button>
                                )}
                            </article>
                        );
                    })}
                </div>
                <p className="font-body text-body-sm text-on-surface-variant max-w-[720px]">
                    Un nouveau plan démarre immédiatement et remplace le plan actuel, sans remboursement du temps restant.
                </p>
            </section>

            {/* Paiement */}
            {planChoisi && (
                <section
                    aria-labelledby="titre-paiement"
                    className="max-w-[720px] bg-surface-container-lowest border border-primary rounded-lg shadow-sm p-lg flex flex-col gap-md"
                >
                    <h2 id="titre-paiement" className="font-headline text-headline-sm text-primary">
                        Payer le plan « {planChoisi.nom} »
                    </h2>
                    <p className="font-body text-body-md text-on-surface">
                        Montant : <span className="font-label text-label-lg tabular-nums">{montantFcfa(planChoisi.prix)}</span>
                    </p>

                    {erreurPaiement && (
                        <p role="alert" className="font-body text-body-sm text-error-text">
                            {erreurPaiement}
                        </p>
                    )}

                    <fieldset className="flex flex-col gap-sm">
                        <legend className="font-label text-label-md text-on-surface mb-xs">Moyen de paiement</legend>
                        {Object.entries(libellesModePaiement).map(([valeur, libelle]) => (
                            <label key={valeur} className="inline-flex items-center gap-sm font-body text-body-md text-on-surface cursor-pointer">
                                <input type="radio" name="mode" value={valeur} checked={mode === valeur} onChange={() => setMode(valeur)} />
                                {libelle}
                            </label>
                        ))}
                    </fieldset>

                    {simulation ? (
                        <div className="flex flex-col gap-xs p-md rounded-md bg-surface">
                            <label htmlFor="scenario" className="font-label text-label-md text-on-surface">
                                Mode simulation : résultat du paiement
                            </label>
                            <select
                                id="scenario"
                                value={scenario}
                                onChange={(e) => setScenario(e.target.value)}
                                className="w-full px-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                            >
                                {scenariosPaiement.map((s) => (
                                    <option key={s.valeur} value={s.valeur}>
                                        {s.libelle}
                                    </option>
                                ))}
                            </select>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                Aucun argent réel n'est débité : aucun opérateur n'est encore branché.
                            </span>
                        </div>
                    ) : (
                        <p className="font-body text-body-sm text-error-text">
                            Le paiement en ligne n'est pas disponible pour le moment.
                        </p>
                    )}

                    <div className="flex flex-wrap gap-sm">
                        <button
                            type="button"
                            disabled={enCours || !simulation}
                            onClick={payer}
                            className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {enCours ? "Paiement en cours…" : `Payer ${montantFcfa(planChoisi.prix)}`}
                        </button>
                        <button
                            type="button"
                            disabled={enCours}
                            onClick={() => setPlanChoisi(null)}
                            className="inline-flex items-center justify-center px-lg py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low disabled:opacity-50"
                        >
                            Annuler
                        </button>
                    </div>
                </section>
            )}

            {/* Historique */}
            <section className="max-w-[920px] flex flex-col gap-md">
                <h2 className="font-headline text-headline-md text-primary">Historique des paiements</h2>
                {paiements.length === 0 && (
                    <p className="font-body text-body-md text-on-surface-variant">Aucun paiement pour le moment.</p>
                )}
                {paiements.map((p) => (
                    <article
                        key={p.id}
                        className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md"
                    >
                        <div className="flex flex-col">
                            <span className="font-label text-label-md text-on-surface">
                                {p.plan_nom} · {montantFcfa(p.montant)}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {libellesModePaiement[p.mode_paiement] || p.mode_paiement} · {dateCourte(p.created_at)}
                            </span>
                            <span className="font-body text-label-sm text-on-surface-variant tabular-nums break-all">{p.reference}</span>
                        </div>
                        <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursPaiement[p.statut]}`}>
                            {libellesPaiement[p.statut] || p.statut}
                        </span>
                    </article>
                ))}
            </section>
        </main>
    );
}