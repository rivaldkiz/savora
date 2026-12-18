import { useState } from "react";
import Champ, { classeInput } from "../components/Champ";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { montantFcfa } from "../lib/format";

/**
 * AdminPlans
 * Plans d'abonnement : création, modification, activation. Le plan GRATUIT est protégé.
 */
const vide = { id: null, code: "", nom: "", description: "", prix: "0", duree: "1", max: "", fonctionnalites: "" };

export default function AdminPlans() {
    const { data, chargement, erreur, recharger } = useApi("/api/v1/admin/plans");
    const [formulaire, setFormulaire] = useState(null);
    const [erreurs, setErreurs] = useState({});
    const [message, setMessage] = useState({ texte: "", erreur: false });
    const [enCours, setEnCours] = useState(false);

    const plans = data ? data.plans : [];

    function ouvrirCreation() {
        setErreurs({});
        setMessage({ texte: "", erreur: false });
        setFormulaire({ ...vide });
    }

    function ouvrirEdition(p) {
        setErreurs({});
        setMessage({ texte: "", erreur: false });
        setFormulaire({
            id: p.id,
            code: p.code,
            nom: p.nom,
            description: p.description || "",
            prix: String(p.prix),
            duree: String(p.duree_mois),
            max: p.max_utilisateurs === null ? "" : String(p.max_utilisateurs),
            fonctionnalites: p.fonctionnalites.join("\n"),
        });
    }

    function handleChange(e) {
        setFormulaire({ ...formulaire, [e.target.name]: e.target.value });
    }

    async function enregistrer(e) {
        e.preventDefault();
        setErreurs({});
        setMessage({ texte: "", erreur: false });

        const e2 = {};
        if (!formulaire.nom.trim()) e2.nom = "Le nom est obligatoire.";
        if (!formulaire.id && !/^[A-Z0-9_]{2,50}$/.test(formulaire.code.trim()))
            e2.code = "Code invalide : majuscules, chiffres et _ (2 à 50 caractères).";
        if (formulaire.prix === "" || isNaN(Number(formulaire.prix)) || Number(formulaire.prix) < 0)
            e2.prix = "Le prix doit être un nombre positif ou nul.";
        if (!Number.isInteger(Number(formulaire.duree)) || Number(formulaire.duree) < 1 || Number(formulaire.duree) > 24)
            e2.duree_mois = "La durée doit être comprise entre 1 et 24 mois.";
        if (Object.keys(e2).length > 0) {
            setErreurs(e2);
            return;
        }

        setEnCours(true);
        try {
            const reponse = await api(formulaire.id ? `/api/v1/admin/plans/${formulaire.id}` : "/api/v1/admin/plans", {
                method: "POST",
                body: JSON.stringify({
                    code: formulaire.code.trim(),
                    nom: formulaire.nom.trim(),
                    description: formulaire.description.trim(),
                    prix: Number(formulaire.prix),
                    duree_mois: Number(formulaire.duree),
                    max_utilisateurs: formulaire.max === "" ? null : Number(formulaire.max),
                    fonctionnalites: formulaire.fonctionnalites.split("\n").map((l) => l.trim()).filter(Boolean),
                }),
            });
            setMessage({ texte: reponse.message, erreur: false });
            setFormulaire(null);
            recharger();
        } catch (err) {
            setErreurs(err.data?.errors || {});
            if (!err.data?.errors) setMessage({ texte: err.message, erreur: true });
        } finally {
            setEnCours(false);
        }
    }

    async function basculer(p) {
        setMessage({ texte: "", erreur: false });
        try {
            const reponse = await api(`/api/v1/admin/plans/${p.id}/statut`, {
                method: "POST",
                body: JSON.stringify({ statut: p.statut === "ACTIF" ? "INACTIF" : "ACTIF" }),
            });
            setMessage({ texte: reponse.message, erreur: false });
        } catch (err) {
            setMessage({ texte: err.message, erreur: true });
        } finally {
            recharger();
        }
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-wrap items-center justify-between gap-md">
                <div className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Plans d'abonnement</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        Un changement de prix n'affecte pas les abonnements en cours.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={ouvrirCreation}
                    className="shrink-0 inline-flex items-center justify-center gap-sm px-lg py-sm rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                    <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                        add
                    </span>
                    <span>Nouveau plan</span>
                </button>
            </div>

            {message.texte && (
                <p
                    role={message.erreur ? "alert" : "status"}
                    className={`max-w-[920px] font-body text-body-sm p-sm rounded ${message.erreur ? "text-on-error-container bg-error-container" : "text-on-success-container bg-success-container"
                        }`}
                >
                    {message.texte}
                </p>
            )}

            {formulaire && (
                <section
                    aria-labelledby="titre-plan"
                    className="max-w-[920px] bg-surface-container-lowest border border-primary rounded-lg shadow-sm p-lg flex flex-col gap-md"
                >
                    <h2 id="titre-plan" className="font-headline text-headline-sm text-primary">
                        {formulaire.id ? `Modifier le plan ${formulaire.code}` : "Nouveau plan"}
                    </h2>

                    <form onSubmit={enregistrer} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-md">
                        {!formulaire.id && (
                            <Champ id="code" label="Code (non modifiable ensuite)" erreur={erreurs.code}>
                                <input
                                    id="code"
                                    name="code"
                                    type="text"
                                    placeholder="Ex. PREMIUM"
                                    value={formulaire.code}
                                    onChange={handleChange}
                                    aria-describedby="code-error"
                                    className={`${classeInput} ${bordure("code")} uppercase`}
                                />
                            </Champ>
                        )}
                        <Champ id="nom" label="Nom" erreur={erreurs.nom}>
                            <input id="nom" name="nom" type="text" maxLength={100} value={formulaire.nom} onChange={handleChange} aria-describedby="nom-error" className={`${classeInput} ${bordure("nom")}`} />
                        </Champ>
                        <Champ id="prix" label="Prix (FCFA)" erreur={erreurs.prix}>
                            <input id="prix" name="prix" type="number" min="0" step="1" inputMode="numeric" value={formulaire.prix} onChange={handleChange} aria-describedby="prix-error" className={`${classeInput} ${bordure("prix")} tabular-nums`} />
                        </Champ>
                        <Champ id="duree" label="Durée (mois)" erreur={erreurs.duree_mois}>
                            <input id="duree" name="duree" type="number" min="1" max="24" inputMode="numeric" value={formulaire.duree} onChange={handleChange} aria-describedby="duree-error" className={`${classeInput} ${bordure("duree_mois")} tabular-nums`} />
                        </Champ>
                        <Champ id="max" label="Membres maximum (vide = illimité)" erreur={erreurs.max_utilisateurs}>
                            <input id="max" name="max" type="number" min="1" inputMode="numeric" value={formulaire.max} onChange={handleChange} aria-describedby="max-error" className={`${classeInput} ${bordure("max_utilisateurs")} tabular-nums`} />
                        </Champ>
                        <div className="md:col-span-2">
                            <Champ id="description" label="Description (facultatif)" erreur={erreurs.description}>
                                <textarea id="description" name="description" rows={2} value={formulaire.description} onChange={handleChange} className={`${classeInput} ${bordure("description")} resize-y`} />
                            </Champ>
                        </div>
                        <div className="md:col-span-2">
                            <Champ id="fonctionnalites" label="Fonctionnalités affichées (une par ligne, 8 maximum)" erreur={erreurs.fonctionnalites}>
                                <textarea id="fonctionnalites" name="fonctionnalites" rows={4} value={formulaire.fonctionnalites} onChange={handleChange} className={`${classeInput} ${bordure("fonctionnalites")} resize-y`} />
                            </Champ>
                        </div>
                        <div className="md:col-span-2 flex flex-wrap gap-sm">
                            <button
                                type="submit"
                                disabled={enCours}
                                className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {enCours ? "Enregistrement…" : "Enregistrer"}
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormulaire(null)}
                                className="inline-flex items-center justify-center px-lg py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low"
                            >
                                Annuler
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg max-w-[1100px] items-stretch">
                {plans.map((p) => (
                    <article
                        key={p.id}
                        className={`bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col justify-between gap-md ${p.statut === "ACTIF" ? "" : "opacity-70"
                            }`}
                    >
                        <div className="flex flex-col gap-sm">
                            <div className="flex items-center justify-between gap-sm">
                                <h2 className="font-headline text-headline-sm text-primary">{p.nom}</h2>
                                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">{p.code}</span>
                            </div>
                            <span className="font-headline text-headline-md text-primary tabular-nums">
                                {p.prix <= 0 ? "Gratuit" : montantFcfa(p.prix)}
                                <span className="font-body text-body-sm text-on-surface-variant">
                                    {" "}
                                    / {p.duree_mois > 1 ? `${p.duree_mois} mois` : "mois"}
                                </span>
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {p.max_utilisateurs === null ? "Membres illimités" : `${p.max_utilisateurs} membres maximum`} · {p.abonnes} abonné
                                {p.abonnes > 1 ? "s" : ""}
                                {p.statut !== "ACTIF" && " · désactivé"}
                            </span>
                            <ul className="flex flex-col gap-xs">
                                {p.fonctionnalites.map((f) => (
                                    <li key={f} className="flex items-start gap-sm font-body text-body-sm text-on-surface">
                                        <span className="material-symbols-outlined text-[16px] text-secondary shrink-0 mt-xs" aria-hidden="true">
                                            check
                                        </span>
                                        {f}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="flex flex-wrap gap-sm">
                            <button
                                type="button"
                                onClick={() => ouvrirEdition(p)}
                                className="inline-flex items-center justify-center px-md py-xs rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                Modifier
                            </button>
                            {p.code !== "GRATUIT" && (
                                <button
                                    type="button"
                                    onClick={() => basculer(p)}
                                    className="inline-flex items-center justify-center px-md py-xs rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                >
                                    {p.statut === "ACTIF" ? "Désactiver" : "Activer"}
                                </button>
                            )}
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}