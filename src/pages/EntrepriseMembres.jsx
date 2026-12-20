import { useState } from "react";
import { useOutletContext, useParams } from "react-router";
import Champ, { classeInput } from "../components/Champ";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { couleursMembre, libellesRole, libellesStatutMembre } from "../lib/constantes";
import { dateCourte, initiales } from "../lib/format";
import Avatar from "../components/Avatar";

/**
 * EntrepriseMembres
 * Équipe de l'entreprise : ajout par e-mail, changement de rôle, désactivation / réactivation.
 * Réservée à l'administrateur de l'entreprise.
 */
const rolesAjoutables = [
    { valeur: "AGENT_SAV", libelle: "Agent SAV" },
    { valeur: "TECHNICIEN", libelle: "Technicien" },
];

export default function EntrepriseMembres() {
    const { entrepriseId } = useParams();
    const { membreActif } = useOutletContext();
    const base = `/api/v1/entreprises/${entrepriseId}/equipe`;

    const { data, chargement, erreur, recharger } = useApi(base);

    const [email, setEmail] = useState("");
    const [role, setRole] = useState("AGENT_SAV");
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [succes, setSucces] = useState("");
    const [erreurAction, setErreurAction] = useState("");
    const [enCours, setEnCours] = useState(false);

    if (membreActif.role !== "ADMIN_ENTREPRISE") {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-on-surface">
                    Seul l'administrateur de l'entreprise peut gérer les membres.
                </p>
            </main>
        );
    }

    const membres = data ? data.membres : [];
    const plan = data ? data.plan : null;
    const max = plan?.max_utilisateurs ?? null; // null = illimité
    const complet = max !== null && plan.actifs >= max;

    async function ajouter(e) {
        e.preventDefault();
        setErreurs({});
        setErreurGlobale("");
        setSucces("");

        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setErreurs({ email: "Adresse e-mail invalide." });
            return;
        }

        setEnCours(true);
        try {
            const reponse = await api(base, { method: "POST", body: JSON.stringify({ email: email.trim(), role }) });
            setSucces(reponse.message);
            setEmail("");
            recharger();
        } catch (err) {
            setErreurs(err.data?.errors || {});
            setErreurGlobale(err.data?.errors ? "" : err.message);
        } finally {
            setEnCours(false);
        }
    }

    // Action sur un membre : rôle ou statut
    async function agir(membre, chemin, corps) {
        setErreurAction("");
        setSucces("");
        setEnCours(true);
        try {
            const reponse = await api(`${base}/${membre.id}/${chemin}`, { method: "POST", body: JSON.stringify(corps) });
            setSucces(reponse.message);
        } catch (err) {
            setErreurAction(err.message);
        } finally {
            setEnCours(false);
            recharger(); // dans tous les cas, on reprend l'état réel du serveur
        }
    }

    function changerStatut(membre) {
        if (membre.statut === "ACTIF") {
            const avertissement =
                membre.tickets_en_cours > 0
                    ? ` Ses ${membre.tickets_en_cours} ticket(s) en cours seront remis dans « À traiter ».`
                    : "";
            if (!window.confirm(`Désactiver ${membre.nom} ?${avertissement}`)) return;
        }
        agir(membre, "statut", { statut: membre.statut === "ACTIF" ? "INACTIF" : "ACTIF" });
    }

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">Membres</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    Les personnes qui traitent les tickets de votre entreprise.
                </p>
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}

            {/* Plan et quota */}
            {plan && (
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-sm max-w-[720px]">
                    <div className="flex flex-wrap items-center justify-between gap-sm">
                        <span className="font-label text-label-md text-on-surface">
                            Plan {plan.nom || "—"} · {plan.actifs} membre{plan.actifs > 1 ? "s" : ""} actif{plan.actifs > 1 ? "s" : ""}
                            {max !== null ? ` sur ${max}` : " (illimité)"}
                        </span>
                        {complet && (
                            <span className="px-sm py-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                                Limite atteinte
                            </span>
                        )}
                    </div>
                    {max !== null && (
                        <div
                            className="w-full h-1.5 rounded-full bg-outline-variant overflow-hidden"
                            role="progressbar"
                            aria-valuenow={plan.actifs}
                            aria-valuemin={0}
                            aria-valuemax={max}
                            aria-label="Membres utilisés"
                        >
                            <div
                                className={`h-full rounded-full ${complet ? "bg-warning" : "bg-secondary"}`}
                                style={{ width: `${Math.min(100, (plan.actifs / max) * 100)}%` }}
                            />
                        </div>
                    )}
                </section>
            )}

            {/* Ajout d'un membre */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md max-w-[720px]">
                <h2 className="font-headline text-headline-sm text-primary">Ajouter un membre</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                    La personne doit déjà avoir un compte SAVora. Elle reçoit une notification et retrouve votre entreprise dans
                    son sélecteur d'espace.
                </p>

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
                    <div
                        role="status"
                        className="flex items-start gap-sm p-sm rounded bg-success-container text-on-success-container font-body text-body-sm"
                    >
                        <span className="material-symbols-outlined text-[18px] shrink-0 mt-xs" aria-hidden="true">
                            check_circle
                        </span>
                        <span>{succes}</span>
                    </div>
                )}

                <form onSubmit={ajouter} noValidate className="grid grid-cols-1 sm:grid-cols-[1fr_200px_auto] gap-md items-start">
                    <Champ id="email" label="Adresse e-mail du compte" erreur={erreurs.email}>
                        <input
                            id="email"
                            type="email"
                            inputMode="email"
                            placeholder="agent@exemple.cm"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-invalid={!!erreurs.email}
                            aria-describedby="email-error"
                            className={`${classeInput} ${erreurs.email ? "border-error" : "border-outline-variant"}`}
                        />
                    </Champ>

                    <Champ id="role" label="Rôle" erreur={erreurs.role}>
                        <select
                            id="role"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className={`${classeInput} border-outline-variant`}
                        >
                            {rolesAjoutables.map((r) => (
                                <option key={r.valeur} value={r.valeur}>
                                    {r.libelle}
                                </option>
                            ))}
                        </select>
                    </Champ>

                    <div className="flex flex-col gap-xs">
                        <span className="hidden sm:block font-label text-label-md invisible" aria-hidden="true">
                            .
                        </span>
                        <button
                            type="submit"
                            disabled={enCours || complet}
                            className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Ajouter
                        </button>
                    </div>
                </form>

                {complet && (
                    <p className="font-body text-body-sm text-on-warning-container">
                        Votre plan est complet : désactivez un membre ou passez à un plan supérieur pour en ajouter.
                    </p>
                )}
            </section>

            {/* Liste des membres */}
            <section className="flex flex-col gap-md max-w-[920px]">
                <h2 className="font-headline text-headline-md text-primary">Équipe ({membres.length})</h2>

                {erreurAction && <p className="font-body text-body-sm text-error-text">{erreurAction}</p>}
                {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}

                {membres.map((m) => {
                    const estAdmin = m.role === "ADMIN_ENTREPRISE";
                    const modifiable = !estAdmin && !m.est_moi;

                    return (
                        <article
                            key={m.id}
                            className={`bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md ${m.statut === "INACTIF" ? "opacity-70" : ""
                                }`}
                        >
                            <div className="flex items-center gap-md min-w-0">
                                <span
                                    className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-secondary/20 text-primary font-label text-label-md font-semibold shrink-0"
                                    aria-hidden="true"
                                >
                                    {m.photo ? <Avatar nom={m.nom} photo={m.photo} classe="w-10 h-10 text-label-md" fond="bg-secondary/20 text-primary" /> : initiales(m.nom)}
                                </span>
                                <div className="flex flex-col min-w-0">
                                    <span className="font-label text-label-md text-on-surface">
                                        {m.nom}
                                        {m.est_moi && <span className="ml-sm font-body text-body-sm text-on-surface-variant">(vous)</span>}
                                    </span>
                                    <span className="font-body text-body-sm text-on-surface-variant truncate">
                                        {[m.email, m.telephone].filter(Boolean).join(" · ")}
                                    </span>
                                    <span className="font-body text-body-sm text-on-surface-variant">
                                        Membre depuis le {m.date_adhesion ? dateCourte(m.date_adhesion) : "—"}
                                        {m.statut === "ACTIF" && ` · ${m.tickets_en_cours} ticket(s) en cours`}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-sm">
                                {modifiable && m.statut === "ACTIF" ? (
                                    <select
                                        aria-label={`Rôle de ${m.nom}`}
                                        value={m.role}
                                        disabled={enCours}
                                        onChange={(e) => agir(m, "role", { role: e.target.value })}
                                        className="px-sm py-xs rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                    >
                                        {rolesAjoutables.map((r) => (
                                            <option key={r.valeur} value={r.valeur}>
                                                {r.libelle}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <span className="px-sm py-xs rounded-full bg-secondary/15 text-primary font-label text-label-sm">
                                        {libellesRole[m.role] || m.role}
                                    </span>
                                )}

                                <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursMembre[m.statut]}`}>
                                    {libellesStatutMembre[m.statut]}
                                </span>

                                {modifiable && (
                                    <button
                                        type="button"
                                        disabled={enCours}
                                        onClick={() => changerStatut(m)}
                                        className="inline-flex items-center justify-center px-md py-xs rounded-md border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {m.statut === "ACTIF" ? "Désactiver" : "Réactiver"}
                                    </button>
                                )}
                            </div>
                        </article>
                    );
                })}
            </section>
        </main>
    );
}