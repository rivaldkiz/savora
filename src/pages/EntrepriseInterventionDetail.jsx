import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router";
import Champ, { classeInput } from "../components/Champ";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { couleursIntervention, libellesIntervention, typesIntervention } from "../lib/constantes";
import { versChampDateHeure } from "../lib/format";

/**
 * EntrepriseInterventionDetail
 * Fiche d'une intervention : planning, diagnostic, travaux, résultat et changements de statut.
 */

// Valeurs du formulaire à partir de l'intervention reçue de l'API
function champsDepuis(i) {
    return {
        type: i.type,
        debut: versChampDateHeure(i.date_debut),
        fin: versChampDateHeure(i.date_fin),
        diagnostic: i.diagnostic || "",
        travaux: i.travaux_effectues || "",
        resultat: i.resultat || "",
        technicienId: String(i.technicien_id),
    };
}

function Formulaire({ entrepriseId, intervention, techniciens, estSav, recharger }) {
    const base = `/api/v1/entreprises/${entrepriseId}/interventions/${intervention.id}`;
    const final = ["TERMINEE", "ANNULEE"].includes(intervention.statut);

    const [champs, setChamps] = useState(champsDepuis(intervention));
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [succes, setSucces] = useState("");
    const [enCours, setEnCours] = useState(false);

    // Remet le formulaire à jour quand le statut change (démarrage, fin, annulation)
    useEffect(() => {
        setChamps(champsDepuis(intervention));
    }, [intervention.statut]); // eslint-disable-line react-hooks/exhaustive-deps

    function handleChange(e) {
        setChamps({ ...champs, [e.target.name]: e.target.value });
    }

    // Envoie les champs du formulaire
    function enregistrer() {
        return api(`${base}/modifier`, {
            method: "POST",
            body: JSON.stringify({
                type: champs.type,
                date_debut: champs.debut,
                date_fin: champs.fin,
                diagnostic: champs.diagnostic,
                travaux_effectues: champs.travaux,
                resultat: champs.resultat,
                technicien_id: estSav ? Number(champs.technicienId) : 0,
            }),
        });
    }

    function changerStatut(statut) {
        return api(`${base}/statut`, { method: "POST", body: JSON.stringify({ statut }) });
    }

    // Exécute une action et affiche son résultat
    async function executer(action) {
        setErreurs({});
        setErreurGlobale("");
        setSucces("");
        setEnCours(true);
        try {
            const reponse = await action();
            setSucces(reponse.message);
        } catch (err) {
            setErreurs(err.data?.errors || {});
            setErreurGlobale(err.data?.errors ? Object.values(err.data.errors)[0] : err.message);
        } finally {
            setEnCours(false);
            recharger(); // dans tous les cas, on reprend l'état réel du serveur
        }
    }

    // Terminer : on enregistre d'abord les champs (résultat compris), puis on change le statut
    function terminer() {
        return executer(async () => {
            await enregistrer();
            return changerStatut("TERMINEE");
        });
    }

    function annuler() {
        if (!window.confirm("Annuler cette intervention ? Cette action est définitive.")) return;
        executer(() => changerStatut("ANNULEE"));
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
            <h2 className="font-headline text-headline-sm text-primary">Détails de l'intervention</h2>

            {erreurGlobale && (
                <div
                    role="alert"
                    className="flex items-start gap-sm p-sm rounded bg-error-container text-on-error-container font-body text-body-sm"
                >
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-xs" aria-hidden="true">
                        error
                    </span>
                    <span>{erreurGlobale}</span>
                </div>
            )}
            {succes && (
                <p role="status" className="font-body text-body-sm text-on-success-container bg-success-container p-sm rounded">
                    {succes}
                </p>
            )}

            <form onSubmit={(e) => e.preventDefault()} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-md">
                <Champ id="type" label="Type" erreur={erreurs.type}>
                    <select
                        id="type"
                        name="type"
                        value={champs.type}
                        onChange={handleChange}
                        disabled={final}
                        className={`${classeInput} ${bordure("type")}`}
                    >
                        {/* Garde un type existant même s'il n'est pas dans la liste habituelle */}
                        {[...new Set([champs.type, ...typesIntervention])].map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                </Champ>

                {estSav && !final ? (
                    <Champ id="technicienId" label="Technicien" erreur={erreurs.technicien_id}>
                        <select
                            id="technicienId"
                            name="technicienId"
                            value={champs.technicienId}
                            onChange={handleChange}
                            className={`${classeInput} ${bordure("technicien_id")}`}
                        >
                            {techniciens.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.nom}
                                </option>
                            ))}
                            {!techniciens.some((t) => String(t.id) === champs.technicienId) && (
                                <option value={champs.technicienId}>{intervention.technicien_nom}</option>
                            )}
                        </select>
                    </Champ>
                ) : (
                    <div className="flex flex-col gap-xs">
                        <span className="font-label text-label-md text-on-surface">Technicien</span>
                        <span className="font-body text-body-md text-on-surface py-sm">{intervention.technicien_nom}</span>
                    </div>
                )}

                <Champ id="debut" label="Début prévu" erreur={erreurs.date_debut}>
                    <input
                        id="debut"
                        name="debut"
                        type="datetime-local"
                        value={champs.debut}
                        onChange={handleChange}
                        disabled={final}
                        aria-describedby="debut-error"
                        className={`${classeInput} ${bordure("date_debut")}`}
                    />
                </Champ>

                <Champ id="fin" label="Fin" erreur={erreurs.date_fin}>
                    <input
                        id="fin"
                        name="fin"
                        type="datetime-local"
                        value={champs.fin}
                        onChange={handleChange}
                        disabled={final}
                        aria-describedby="fin-error"
                        className={`${classeInput} ${bordure("date_fin")}`}
                    />
                </Champ>

                <div className="md:col-span-2">
                    <Champ id="diagnostic" label="Diagnostic" erreur={erreurs.diagnostic}>
                        <textarea
                            id="diagnostic"
                            name="diagnostic"
                            rows={3}
                            value={champs.diagnostic}
                            onChange={handleChange}
                            disabled={final}
                            placeholder="Ce qui a été constaté…"
                            className={`${classeInput} ${bordure("diagnostic")} resize-y`}
                        />
                    </Champ>
                </div>

                <div className="md:col-span-2">
                    <Champ id="travaux" label="Travaux effectués" erreur={erreurs.travaux_effectues}>
                        <textarea
                            id="travaux"
                            name="travaux"
                            rows={3}
                            value={champs.travaux}
                            onChange={handleChange}
                            disabled={final}
                            placeholder="Ce qui a été réparé, remplacé…"
                            className={`${classeInput} ${bordure("travaux_effectues")} resize-y`}
                        />
                    </Champ>
                </div>

                <div className="md:col-span-2">
                    <Champ id="resultat" label="Résultat (obligatoire pour terminer)" erreur={erreurs.resultat}>
                        <textarea
                            id="resultat"
                            name="resultat"
                            rows={2}
                            value={champs.resultat}
                            onChange={handleChange}
                            disabled={final}
                            placeholder="Le problème est-il réglé ?"
                            className={`${classeInput} ${bordure("resultat")} resize-y`}
                        />
                    </Champ>
                </div>
            </form>

            {final ? (
                <p className="font-body text-body-sm text-on-surface-variant">
                    Cette intervention est {intervention.statut === "TERMINEE" ? "terminée" : "annulée"} : elle n'est plus modifiable.
                </p>
            ) : (
                <div className="flex flex-wrap gap-sm pt-sm">
                    <button
                        type="button"
                        disabled={enCours}
                        onClick={() => executer(enregistrer)}
                        className="inline-flex items-center justify-center px-lg py-sm rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Enregistrer
                    </button>

                    {intervention.statut === "PLANIFIEE" && (
                        <button
                            type="button"
                            disabled={enCours}
                            onClick={() => executer(() => changerStatut("EN_COURS"))}
                            className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Démarrer
                        </button>
                    )}

                    {intervention.statut === "EN_COURS" && (
                        <button
                            type="button"
                            disabled={enCours}
                            onClick={terminer}
                            className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Terminer l'intervention
                        </button>
                    )}

                    <button
                        type="button"
                        disabled={enCours}
                        onClick={annuler}
                        className="inline-flex items-center justify-center px-lg py-sm rounded border border-error text-error-text bg-surface-container-lowest font-label text-label-lg hover:bg-error-container/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Annuler l'intervention
                    </button>
                </div>
            )}
        </section>
    );
}

export default function EntrepriseInterventionDetail() {
    const { entrepriseId, interventionId } = useParams();
    const { membreActif } = useOutletContext();
    const { data, chargement, erreur, recharger } = useApi(
        `/api/v1/entreprises/${entrepriseId}/interventions/${interventionId}`
    );
    const membres = useApi(`/api/v1/entreprises/${entrepriseId}/membres`); // refusé aux techniciens : ignoré

    if (chargement && !data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl flex flex-col gap-md">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
                <Link
                    to={`/entreprise/${entrepriseId}/interventions`}
                    className="font-label text-label-md text-primary hover:underline w-fit"
                >
                    ← Interventions
                </Link>
            </main>
        );
    }

    const { intervention, ticket } = data;
    const estSav = ["ADMIN_ENTREPRISE", "AGENT_SAV"].includes(membreActif.role);
    const techniciens = membres.data ? membres.data.membres.filter((m) => m.role === "TECHNICIEN") : [];

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[860px] flex flex-col gap-lg">
                <Link
                    to={`/entreprise/${entrepriseId}/interventions`}
                    className="font-label text-label-md text-primary hover:underline w-fit"
                >
                    ← Interventions
                </Link>

                {/* En-tête : ticket et client */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <div className="flex flex-wrap items-center justify-between gap-md">
                        <h1 className="font-headline text-headline-lg text-primary">{intervention.type}</h1>
                        <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursIntervention[intervention.statut]}`}>
                            {libellesIntervention[intervention.statut]}
                        </span>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md font-body text-body-md">
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Ticket</dt>
                            <dd>
                                <Link
                                    to={`/entreprise/${entrepriseId}/tickets/${ticket.id}`}
                                    className="text-primary hover:underline"
                                >
                                    {ticket.reference} · {ticket.titre}
                                </Link>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Produit</dt>
                            <dd className="text-on-surface">{ticket.bien_nom || "Aucun bien en particulier"}</dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="text-on-surface-variant text-body-sm">Client</dt>
                            <dd className="text-on-surface">{ticket.client_nom}</dd>
                            <dd className="text-on-surface-variant text-body-sm">
                                {[ticket.client_telephone, ticket.client_email].filter(Boolean).join(" · ")}
                            </dd>
                        </div>
                    </dl>

                    {intervention.statut === "TERMINEE" && ["OUVERT", "EN_COURS", "EN_ATTENTE_CLIENT"].includes(ticket.statut) && (
                        <p className="font-body text-body-sm text-on-surface-variant">
                            Intervention terminée : si le problème est réglé, ouvrez le ticket pour le marquer comme résolu.
                        </p>
                    )}
                </section>

                <Formulaire
                    entrepriseId={entrepriseId}
                    intervention={intervention}
                    techniciens={techniciens}
                    estSav={estSav}
                    recharger={recharger}
                />
            </div>
        </main>
    );
}