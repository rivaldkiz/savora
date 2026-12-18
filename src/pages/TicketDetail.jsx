import { useState } from "react";
import { Link, useParams } from "react-router";
import ProgressionTicket from "../components/dashboard/ProgressionTicket";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import {
    couleursStatut,
    etapeDuStatut,
    libellesAction,
    libellesIntervention,
    libellesStatut,
} from "../lib/constantes";
import { dateCourte, dateHeure, ilYa } from "../lib/format";

/**
 * TicketDetail
 * Détail d'un ticket : progression, infos, interventions, commentaires, historique.
 */
export default function TicketDetail() {
    const { id } = useParams();
    const { data, chargement, erreur, recharger } = useApi(`/api/v1/client/tickets/${id}`);

    const [contenu, setContenu] = useState("");
    const [erreurCommentaire, setErreurCommentaire] = useState("");
    const [erreurAction, setErreurAction] = useState("");
    const [envoi, setEnvoi] = useState(false);

    const [refus, setRefus] = useState(false);
    const [motif, setMotif] = useState("");
    const [erreurRefus, setErreurRefus] = useState("");

    async function refuserResolution(e) {
        e.preventDefault();
        setErreurRefus("");
        if (!motif.trim()) {
            setErreurRefus("Expliquez en quelques mots ce qui n'est pas réglé.");
            return;
        }
        try {
            await api(`/api/v1/client/tickets/${id}/refuser`, {
                method: "POST",
                body: JSON.stringify({ motif: motif.trim() }),
            });
            setRefus(false);
            setMotif("");
            recharger();
        } catch (err) {
            setErreurRefus(err.data?.errors?.motif || err.message);
        }
    }

    async function envoyerCommentaire(e) {
        e.preventDefault();
        setErreurCommentaire("");
        if (!contenu.trim()) {
            setErreurCommentaire("Le commentaire est vide.");
            return;
        }
        setEnvoi(true);
        try {
            await api(`/api/v1/client/tickets/${id}/commentaires`, {
                method: "POST",
                body: JSON.stringify({ contenu: contenu.trim() }),
            });
            setContenu("");
            recharger();
        } catch (err) {
            setErreurCommentaire(err.data?.errors?.contenu || err.message);
        } finally {
            setEnvoi(false);
        }
    }

    async function confirmerResolution() {
        setErreurAction("");
        try {
            await api(`/api/v1/client/tickets/${id}/confirmer`, { method: "POST" });
            recharger();
        } catch (err) {
            setErreurAction(err.message);
        }
    }

    if (chargement && !data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl flex flex-col gap-md">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
                <Link to="/mes-tickets" className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Mes tickets
                </Link>
            </main>
        );
    }

    const { ticket, historique, commentaires, interventions } = data;
    const clos = ticket.statut === "CLOTURE";

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[860px] flex flex-col gap-lg">
                <Link to="/mes-tickets" className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Mes tickets
                </Link>

                {/* En-tête + progression */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <div className="flex flex-wrap items-center justify-between gap-md">
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                            {ticket.reference} · {ticket.categorie}
                        </span>
                        <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursStatut[ticket.statut]}`}>
                            {libellesStatut[ticket.statut]}
                        </span>
                    </div>

                    <h1 className="font-headline text-headline-lg text-primary">{ticket.titre}</h1>
                    <p className="font-body text-body-md text-on-surface whitespace-pre-line">{ticket.description}</p>

                    <ProgressionTicket etape={etapeDuStatut[ticket.statut] ?? 0} />

                    {ticket.statut === "RESOLU" && (
                        <div className="flex flex-col gap-md p-md rounded-md bg-success-container text-on-success-container">
                            <span className="font-body text-body-md">
                                L'entreprise indique avoir résolu votre problème. Est-ce bien le cas ? Sans réponse de votre part sous
                                7 jours, le ticket sera clôturé automatiquement.
                            </span>

                            {!refus ? (
                                <div className="flex flex-wrap gap-sm">
                                    <button
                                        type="button"
                                        onClick={confirmerResolution}
                                        className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                                    >
                                        Confirmer la résolution
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRefus(true)}
                                        className="inline-flex items-center justify-center px-lg py-sm rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                    >
                                        Ce n'est pas résolu
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={refuserResolution} noValidate className="flex flex-col gap-sm">
                                    <label htmlFor="motif-refus" className="font-label text-label-md">
                                        Qu'est-ce qui n'est pas réglé ?
                                    </label>
                                    <textarea
                                        id="motif-refus"
                                        rows={3}
                                        value={motif}
                                        onChange={(e) => setMotif(e.target.value)}
                                        placeholder="Décrivez ce qui ne fonctionne toujours pas…"
                                        className="w-full px-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-y"
                                    />
                                    {erreurRefus && <span className="font-body text-body-sm text-error-text">{erreurRefus}</span>}
                                    <div className="flex flex-wrap gap-sm">
                                        <button
                                            type="submit"
                                            className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                                        >
                                            Rouvrir le ticket
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setRefus(false);
                                                setErreurRefus("");
                                            }}
                                            className="inline-flex items-center justify-center px-lg py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low"
                                        >
                                            Annuler
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}
                    {erreurAction && <p className="font-body text-body-sm text-error-text">{erreurAction}</p>}
                </section>

                {/* Informations */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg">
                    <h2 className="font-headline text-headline-sm text-primary mb-md">Informations</h2>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md font-body text-body-md">
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Entreprise</dt>
                            <dd className="text-on-surface">{ticket.entreprise_nom}</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Bien concerné</dt>
                            <dd className="text-on-surface">{ticket.bien_nom || "Aucun bien en particulier"}</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Garantie</dt>
                            <dd className="text-on-surface">
                                {ticket.garantie_type ? `${ticket.garantie_type} · jusqu'au ${dateCourte(ticket.garantie_fin)}` : "—"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Pris en charge par</dt>
                            <dd className="text-on-surface">{ticket.agent_nom || "En attente de prise en charge"}</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Priorité</dt>
                            <dd className="text-on-surface capitalize">{ticket.priorite.toLowerCase()}</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Ouvert le</dt>
                            <dd className="text-on-surface">{dateCourte(ticket.created_at)}</dd>
                        </div>
                    </dl>
                </section>

                {/* Interventions */}
                {interventions.length > 0 && (
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        <h2 className="font-headline text-headline-sm text-primary">Interventions</h2>
                        {interventions.map((i) => (
                            <div key={i.id} className="flex flex-col gap-xs pb-md border-b border-outline-variant last:border-b-0 last:pb-0">
                                <div className="flex flex-wrap items-center justify-between gap-sm">
                                    <span className="font-label text-label-md text-on-surface">{i.type}</span>
                                    <span className="font-label text-label-sm text-on-surface-variant">
                                        {libellesIntervention[i.statut] || i.statut}
                                    </span>
                                </div>
                                <span className="font-body text-body-sm text-on-surface-variant">
                                    Technicien : {i.technicien}
                                    {i.date_debut && ` · ${dateHeure(i.date_debut)}`}
                                </span>
                                {i.resultat && <span className="font-body text-body-sm text-on-surface">{i.resultat}</span>}
                            </div>
                        ))}
                    </section>
                )}

                {/* Commentaires */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Échanges</h2>

                    {commentaires.length === 0 && (
                        <p className="font-body text-body-md text-on-surface-variant">Aucun message pour le moment.</p>
                    )}

                    {commentaires.map((c) => (
                        <div
                            key={c.id}
                            className={`flex flex-col gap-xs p-md rounded-md ${c.est_moi ? "bg-secondary/10" : "bg-surface"}`}
                        >
                            <div className="flex items-center justify-between gap-sm">
                                <span className="font-label text-label-md text-on-surface">{c.est_moi ? "Vous" : c.auteur}</span>
                                <span className="font-body text-label-sm text-on-surface-variant">{ilYa(c.created_at)}</span>
                            </div>
                            <p className="font-body text-body-md text-on-surface whitespace-pre-line">{c.contenu}</p>
                        </div>
                    ))}

                    {!clos ? (
                        <form onSubmit={envoyerCommentaire} noValidate className="flex flex-col gap-sm">
                            <label htmlFor="commentaire" className="font-label text-label-md text-on-surface">
                                Ajouter un message
                            </label>
                            <textarea
                                id="commentaire"
                                rows={3}
                                value={contenu}
                                onChange={(e) => setContenu(e.target.value)}
                                placeholder="Une précision, une question…"
                                className="w-full px-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-y"
                            />
                            {erreurCommentaire && <span className="font-body text-body-sm text-error-text">{erreurCommentaire}</span>}
                            <button
                                type="submit"
                                disabled={envoi}
                                className="w-fit inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {envoi ? "Envoi…" : "Envoyer"}
                            </button>
                        </form>
                    ) : (
                        <p className="font-body text-body-sm text-on-surface-variant">
                            Ce ticket est clôturé : il n'accepte plus de nouveaux messages.
                        </p>
                    )}
                </section>

                {/* Historique */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Historique</h2>
                    <ol className="flex flex-col gap-md">
                        {historique.map((h, index) => (
                            <li key={index} className="flex gap-sm">
                                <span className="w-2 h-2 rounded-full bg-secondary shrink-0 mt-[7px]" aria-hidden="true" />
                                <div className="flex flex-col">
                                    <span className="font-label text-label-md text-on-surface">
                                        {libellesAction[h.action] || h.action}
                                        {h.nouveau_statut && h.nouveau_statut !== h.ancien_statut &&
                                            ` → ${libellesStatut[h.nouveau_statut] || h.nouveau_statut}`}
                                    </span>
                                    <span className="font-body text-body-sm text-on-surface-variant">
                                        {h.action === "CLOTURE_AUTO" ? "Système" : h.auteur} · {ilYa(h.created_at)}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>
        </main>
    );
}