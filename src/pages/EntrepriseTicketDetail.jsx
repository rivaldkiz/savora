import { useState } from "react";
import { Link, useOutletContext, useParams } from "react-router";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { typesGarantie } from "../lib/adapters";
import {
    couleursPriorite,
    couleursStatut,
    libellesAction,
    libellesBoutonStatut,
    libellesIntervention,
    libellesPriorite,
    libellesRole,
    libellesStatutEquipe,
    transitionsStatut,
    categories,
} from "../lib/constantes";
import { dateCourte, dateHeure, ilYa } from "../lib/format";
import PlanifierIntervention from "../components/entreprise/PlanifierIntervention";

/**
 * EntrepriseTicketDetail
 * Traitement d'un ticket : affecter, changer le statut ou la priorité, répondre, noter en interne.
 */
const classeChamp =
    "w-full px-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none";

export default function EntrepriseTicketDetail() {
    const { entrepriseId, ticketId } = useParams();
    const { membreActif } = useOutletContext();
    const base = `/api/v1/entreprises/${entrepriseId}/tickets/${ticketId}`;

    const { data, chargement, erreur, recharger } = useApi(base);
    const membres = useApi(`/api/v1/entreprises/${entrepriseId}/membres`); // refusé aux techniciens : ignoré

    const [membreChoisi, setMembreChoisi] = useState("");
    const [note, setNote] = useState("");
    const [contenu, setContenu] = useState("");
    const [visibilite, setVisibilite] = useState("PUBLIQUE");
    const [erreurAction, setErreurAction] = useState("");
    const [enCours, setEnCours] = useState(false);


    async function changerCategorie(categorie) {
        await appeler("categorie", { categorie });
    }

    async function cloturer() {
        if (!window.confirm("Clôturer ce ticket ? Cette action est définitive.")) return;
        await appeler("cloturer", {});
    }
    // Appel d'une action POST ; retourne true si elle a réussi
    async function appeler(chemin, corps) {
        setErreurAction("");
        setEnCours(true);
        try {
            await api(`${base}/${chemin}`, { method: "POST", body: JSON.stringify(corps) });
            recharger();
            return true;
        } catch (err) {
            const premiere = err.data?.errors ? Object.values(err.data.errors)[0] : null;
            setErreurAction(premiere || err.message);
            return false;
        } finally {
            setEnCours(false);
        }
    }

    async function changerStatut(statut) {
        if (await appeler("statut", { statut, note: note.trim() })) setNote("");
    }

    async function envoyerCommentaire(e) {
        e.preventDefault();
        if (!contenu.trim()) {
            setErreurAction("Le message est vide.");
            return;
        }
        if (await appeler("commentaires", { contenu: contenu.trim(), visibilite })) setContenu("");
    }

    if (chargement && !data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl flex flex-col gap-md">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
                <Link to={`/entreprise/${entrepriseId}/tickets`} className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Tickets
                </Link>
            </main>
        );
    }

    const { ticket, historique, commentaires, interventions } = data;
    const estSav = ["ADMIN_ENTREPRISE", "AGENT_SAV"].includes(membreActif.role);
    const peutAgir = estSav || ticket.membre_assigne_id === membreActif.id;
    const clos = ticket.statut === "CLOTURE";
    const listeMembres = membres.data ? membres.data.membres : [];
    const valeurMembre = membreChoisi !== "" ? membreChoisi : String(ticket.membre_assigne_id ?? "");

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[920px] flex flex-col gap-lg">
                <Link to={`/entreprise/${entrepriseId}/tickets`} className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Tickets
                </Link>

                {/* En-tête */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <div className="flex flex-wrap items-center justify-between gap-md">
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                            {ticket.reference} · {ticket.categorie} · ouvert {ilYa(ticket.created_at)}
                        </span>
                        <div className="flex flex-wrap items-center gap-sm">
                            <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursPriorite[ticket.priorite]}`}>
                                Priorité {libellesPriorite[ticket.priorite]?.toLowerCase() || ticket.priorite}
                            </span>
                            <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursStatut[ticket.statut]}`}>
                                {libellesStatutEquipe[ticket.statut]}
                            </span>
                        </div>
                    </div>
                    <h1 className="font-headline text-headline-lg text-primary">{ticket.titre}</h1>
                    <p className="font-body text-body-md text-on-surface whitespace-pre-line">{ticket.description}</p>
                </section>

                {/* Actions */}
                {!clos && peutAgir && (
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        <h2 className="font-headline text-headline-sm text-primary">Traitement</h2>

                        {estSav && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                                <div className="flex flex-col gap-xs">
                                    <label htmlFor="affectation" className="font-label text-label-md text-on-surface">
                                        Affecté à
                                    </label>
                                    <div className="flex gap-sm">
                                        <select
                                            id="affectation"
                                            value={valeurMembre}
                                            onChange={(e) => setMembreChoisi(e.target.value)}
                                            className={classeChamp}
                                        >
                                            <option value="">Choisissez un membre</option>
                                            {listeMembres.map((m) => (
                                                <option key={m.id} value={m.id}>
                                                    {m.nom} · {libellesRole[m.role] || m.role}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            disabled={enCours || !valeurMembre}
                                            onClick={() => appeler("affecter", { membre_id: Number(valeurMembre) })}
                                            className="shrink-0 inline-flex items-center justify-center px-md py-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Affecter
                                        </button>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-xs">
                                    <label htmlFor="priorite" className="font-label text-label-md text-on-surface">
                                        Priorité
                                    </label>
                                    <select
                                        id="priorite"
                                        value={ticket.priorite}
                                        disabled={enCours}
                                        onChange={(e) => appeler("priorite", { priorite: e.target.value })}
                                        className={classeChamp}
                                    >
                                        {Object.entries(libellesPriorite).map(([valeur, libelle]) => (
                                            <option key={valeur} value={valeur}>
                                                {libelle}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-xs md:col-span-2">
                                    <label htmlFor="categorie" className="font-label text-label-md text-on-surface">
                                        Catégorie
                                    </label>
                                    <select
                                        id="categorie"
                                        value={ticket.categorie}
                                        disabled={enCours}
                                        onChange={(e) => changerCategorie(e.target.value)}
                                        className={classeChamp}
                                    >
                                        {[...new Set([ticket.categorie, ...categories])].map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col gap-sm">
                            <label htmlFor="note-statut" className="font-label text-label-md text-on-surface">
                                Changer le statut
                            </label>
                            <input
                                id="note-statut"
                                type="text"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                maxLength={1000}
                                placeholder="Note pour l'historique (facultatif)"
                                className={classeChamp}
                            />
                            <div className="flex flex-wrap gap-sm">
                                {(transitionsStatut[ticket.statut] || []).map((statut) => (
                                    <button
                                        key={statut}
                                        type="button"
                                        disabled={enCours}
                                        onClick={() => changerStatut(statut)}
                                        className="inline-flex items-center justify-center px-md py-sm rounded-md border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {libellesBoutonStatut[statut]}
                                    </button>
                                ))}

                                {estSav && ticket.statut === "RESOLU" && (
                                    <button
                                        type="button"
                                        disabled={enCours}
                                        onClick={cloturer}
                                        className="inline-flex items-center justify-center px-md py-sm rounded-md bg-primary text-on-primary font-label text-label-md hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Clôturer le ticket
                                    </button>
                                )}
                            </div>
                        </div>

                        {erreurAction && <p className="font-body text-body-sm text-error-text">{erreurAction}</p>}
                    </section>
                )}

                {/* Client, produit et garantie */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg">
                    <h2 className="font-headline text-headline-sm text-primary mb-md">Client et produit</h2>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md font-body text-body-md">
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Client</dt>
                            <dd className="text-on-surface">{ticket.client_nom}</dd>
                            <dd className="text-on-surface-variant text-body-sm">
                                {[ticket.client_email, ticket.client_telephone].filter(Boolean).join(" · ")}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Produit concerné</dt>
                            <dd className="text-on-surface">{ticket.bien_nom || "Aucun bien en particulier"}</dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="text-on-surface-variant text-body-sm">Garantie</dt>
                            {ticket.garantie_type ? (
                                <dd className="flex flex-col gap-xs">
                                    <span className="text-on-surface">
                                        {typesGarantie[ticket.garantie_type] || ticket.garantie_type} · du{" "}
                                        {dateCourte(ticket.garantie_debut)} au {dateCourte(ticket.garantie_fin)}
                                    </span>
                                    <span
                                        className={`w-fit px-sm py-xs rounded-full font-label text-label-sm ${ticket.garantie_valide
                                            ? "bg-success-container text-on-success-container"
                                            : "bg-error-container text-on-error-container"
                                            }`}
                                    >
                                        {ticket.garantie_valide
                                            ? "Garantie valide à la date de la demande"
                                            : "Garantie expirée à la date de la demande"}
                                    </span>
                                    {ticket.garantie_couverture && (
                                        <span className="text-on-surface-variant text-body-sm">Couvre : {ticket.garantie_couverture}</span>
                                    )}
                                    {ticket.garantie_exclusions && (
                                        <span className="text-on-surface-variant text-body-sm whitespace-pre-line">
                                            Exclusions : {ticket.garantie_exclusions}
                                        </span>
                                    )}
                                </dd>
                            ) : (
                                <dd className="text-on-surface">Aucune garantie liée à ce ticket</dd>
                            )}
                        </div>
                    </dl>
                </section>

                {/* Interventions (création à l'étape suivante) */}
                {!clos &&
                    ["OUVERT", "EN_COURS", "EN_ATTENTE_CLIENT"].includes(ticket.statut) &&
                    (estSav || ticket.membre_assigne_id === membreActif.id) && (
                        <PlanifierIntervention
                            entrepriseId={entrepriseId}
                            ticketId={ticketId}
                            estSav={estSav}
                            techniciens={listeMembres.filter((m) => m.role === "TECHNICIEN")}
                            onCree={recharger}
                        />
                    )}
                {interventions.length > 0 && (
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        <h2 className="font-headline text-headline-sm text-primary">Interventions</h2>
                        {interventions.map((i) => (
                            <div key={i.id} className="flex flex-col gap-xs pb-md border-b border-outline-variant last:border-b-0 last:pb-0">
                                <div className="flex flex-wrap items-center justify-between gap-sm">
                                    <Link
                                        to={`/entreprise/${entrepriseId}/interventions/${i.id}`}
                                        className="font-label text-label-md text-primary hover:underline"
                                    >
                                        {i.type}
                                    </Link>
                                    <span className="font-label text-label-sm text-on-surface-variant">
                                        {libellesIntervention[i.statut] || i.statut}
                                    </span>
                                </div>
                                <span className="font-body text-body-sm text-on-surface-variant">
                                    Technicien : {i.technicien}
                                    {i.date_debut && ` · ${dateHeure(i.date_debut)}`}
                                </span>
                                {i.diagnostic && <span className="font-body text-body-sm text-on-surface">Diagnostic : {i.diagnostic}</span>}
                                {i.travaux_effectues && (
                                    <span className="font-body text-body-sm text-on-surface">Travaux : {i.travaux_effectues}</span>
                                )}
                                {i.resultat && <span className="font-body text-body-sm text-on-surface">Résultat : {i.resultat}</span>}
                            </div>
                        ))}
                    </section>
                )}

                {/* Échanges */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Échanges</h2>

                    {commentaires.length === 0 && (
                        <p className="font-body text-body-md text-on-surface-variant">Aucun message pour le moment.</p>
                    )}

                    {commentaires.map((c) => (
                        <div
                            key={c.id}
                            className={`flex flex-col gap-xs p-md rounded-md ${c.visibilite === "INTERNE" ? "bg-warning-container" : c.est_moi ? "bg-secondary/10" : "bg-surface"
                                }`}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-sm">
                                <span className="font-label text-label-md text-on-surface">
                                    {c.est_moi ? "Vous" : c.auteur}
                                    {c.visibilite === "INTERNE" && (
                                        <span className="ml-sm font-label text-label-sm text-on-warning-container">Note interne</span>
                                    )}
                                </span>
                                <span className="font-body text-label-sm text-on-surface-variant">{ilYa(c.created_at)}</span>
                            </div>
                            <p className="font-body text-body-md text-on-surface whitespace-pre-line">{c.contenu}</p>
                        </div>
                    ))}

                    {peutAgir ? (
                        <form onSubmit={envoyerCommentaire} noValidate className="flex flex-col gap-sm">
                            <label htmlFor="commentaire" className="font-label text-label-md text-on-surface">
                                Ajouter un message
                            </label>
                            <textarea
                                id="commentaire"
                                rows={3}
                                value={contenu}
                                onChange={(e) => setContenu(e.target.value)}
                                placeholder={visibilite === "INTERNE" ? "Note visible uniquement par l'équipe…" : "Message visible par le client…"}
                                className={`${classeChamp} resize-y`}
                            />

                            <div className="flex flex-wrap items-center gap-md">
                                <label className="inline-flex items-center gap-sm font-body text-body-sm text-on-surface cursor-pointer">
                                    <input
                                        type="radio"
                                        name="visibilite"
                                        value="PUBLIQUE"
                                        checked={visibilite === "PUBLIQUE"}
                                        onChange={() => setVisibilite("PUBLIQUE")}
                                        disabled={clos}
                                    />
                                    Visible par le client
                                </label>
                                <label className="inline-flex items-center gap-sm font-body text-body-sm text-on-surface cursor-pointer">
                                    <input
                                        type="radio"
                                        name="visibilite"
                                        value="INTERNE"
                                        checked={visibilite === "INTERNE"}
                                        onChange={() => setVisibilite("INTERNE")}
                                    />
                                    Note interne
                                </label>
                            </div>

                            {erreurAction && clos && <span className="font-body text-body-sm text-error-text">{erreurAction}</span>}
                            <button
                                type="submit"
                                disabled={enCours}
                                className="w-fit inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {enCours ? "Envoi…" : "Envoyer"}
                            </button>
                        </form>
                    ) : (
                        <p className="font-body text-body-sm text-on-surface-variant">
                            Ce ticket n'est pas affecté à votre compte : vous ne pouvez pas le modifier.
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
                                            ` → ${libellesStatutEquipe[h.nouveau_statut] || h.nouveau_statut}`}
                                    </span>
                                    <span className="font-body text-body-sm text-on-surface-variant">
                                        {h.action === "CLOTURE_AUTO" ? "Système" : h.auteur} · {ilYa(h.created_at)}
                                    </span>
                                    {h.commentaire && <span className="font-body text-body-sm text-on-surface">{h.commentaire}</span>}
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>
        </main>
    );
}