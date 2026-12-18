import { useState } from "react";
import { useOutletContext, useParams } from "react-router";
import Champ, { classeInput } from "../components/Champ";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { montantFcfa } from "../lib/format";

/**
 * EntrepriseProduits
 * Catalogue de produits de l'entreprise : ajout, modification, désactivation.
 * Réservée à l'administrateur de l'entreprise.
 */
const vide = { id: null, reference: "", nom: "", marque: "", modele: "", description: "", prix: "" };

const onglets = [
    { id: "actifs", libelle: "Actifs", filtre: (p) => p.statut === "ACTIF" },
    { id: "desactives", libelle: "Désactivés", filtre: (p) => p.statut !== "ACTIF" },
    { id: "tous", libelle: "Tous", filtre: () => true },
];

export default function EntrepriseProduits() {
    const { entrepriseId } = useParams();
    const { membreActif } = useOutletContext();
    const base = `/api/v1/entreprises/${entrepriseId}/produits`;
    const { data, chargement, erreur, recharger } = useApi(base);

    const [formulaire, setFormulaire] = useState(null); // null = fermé
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [succes, setSucces] = useState("");
    const [enCours, setEnCours] = useState(false);
    const [ongletActif, setOngletActif] = useState("actifs");
    const [recherche, setRecherche] = useState("");

    if (membreActif.role !== "ADMIN_ENTREPRISE") {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-on-surface">
                    Seul l'administrateur de l'entreprise peut gérer le catalogue.
                </p>
            </main>
        );
    }

    const produits = data ? data.produits : [];
    const terme = recherche.trim().toLowerCase();
    const correspondants = produits.filter(
        (p) =>
            !terme ||
            p.nom.toLowerCase().includes(terme) ||
            p.reference.toLowerCase().includes(terme) ||
            (p.marque || "").toLowerCase().includes(terme)
    );
    const dansOnglet = (onglet) => correspondants.filter(onglet.filtre);
    const affiches = dansOnglet(onglets.find((o) => o.id === ongletActif));

    function ouvrirCreation() {
        setErreurs({});
        setErreurGlobale("");
        setSucces("");
        setFormulaire({ ...vide });
    }

    function ouvrirEdition(p) {
        setErreurs({});
        setErreurGlobale("");
        setSucces("");
        setFormulaire({
            id: p.id,
            reference: p.reference,
            nom: p.nom,
            marque: p.marque || "",
            modele: p.modele || "",
            description: p.description || "",
            prix: p.prix === null ? "" : String(p.prix),
        });
    }

    function handleChange(e) {
        setFormulaire({ ...formulaire, [e.target.name]: e.target.value });
    }

    async function enregistrer(e) {
        e.preventDefault();
        setErreurs({});
        setErreurGlobale("");

        const e2 = {};
        if (!formulaire.reference.trim()) e2.reference = "La référence est obligatoire.";
        if (!formulaire.nom.trim()) e2.nom = "Le nom est obligatoire.";
        if (formulaire.prix !== "" && (isNaN(Number(formulaire.prix)) || Number(formulaire.prix) < 0))
            e2.prix = "Le prix doit être un nombre positif ou nul.";
        if (Object.keys(e2).length > 0) {
            setErreurs(e2);
            return;
        }

        setEnCours(true);
        try {
            const reponse = await api(formulaire.id ? `${base}/${formulaire.id}` : base, {
                method: "POST",
                body: JSON.stringify({
                    reference: formulaire.reference.trim(),
                    nom: formulaire.nom.trim(),
                    marque: formulaire.marque.trim(),
                    modele: formulaire.modele.trim(),
                    description: formulaire.description.trim(),
                    prix: formulaire.prix === "" ? null : Number(formulaire.prix),
                }),
            });
            setSucces(reponse.message);
            setFormulaire(null);
            recharger();
        } catch (err) {
            setErreurs(err.data?.errors || {});
            setErreurGlobale(err.data?.errors ? "" : err.message);
        } finally {
            setEnCours(false);
        }
    }

    async function basculer(p) {
        setSucces("");
        setErreurGlobale("");
        try {
            const reponse = await api(`${base}/${p.id}/statut`, {
                method: "POST",
                body: JSON.stringify({ statut: p.statut === "ACTIF" ? "INACTIF" : "ACTIF" }),
            });
            setSucces(reponse.message);
        } catch (err) {
            setErreurGlobale(err.message);
        } finally {
            recharger();
        }
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-wrap items-center justify-between gap-md">
                <div className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Produits</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        Le catalogue de votre entreprise, utilisé pour enregistrer vos ventes.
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
                    <span>Nouveau produit</span>
                </button>
            </div>

            {succes && (
                <p role="status" className="max-w-[920px] font-body text-body-sm text-on-success-container bg-success-container p-sm rounded">
                    {succes}
                </p>
            )}
            {erreurGlobale && (
                <p role="alert" className="max-w-[920px] font-body text-body-sm text-on-error-container bg-error-container p-sm rounded">
                    {erreurGlobale}
                </p>
            )}

            {/* Formulaire d'ajout / de modification */}
            {formulaire && (
                <section
                    aria-labelledby="titre-formulaire"
                    className="max-w-[920px] bg-surface-container-lowest border border-primary rounded-lg shadow-sm p-lg flex flex-col gap-md"
                >
                    <h2 id="titre-formulaire" className="font-headline text-headline-sm text-primary">
                        {formulaire.id ? "Modifier le produit" : "Nouveau produit"}
                    </h2>

                    <form onSubmit={enregistrer} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-md">
                        <Champ id="reference" label="Référence" erreur={erreurs.reference}>
                            <input
                                id="reference"
                                name="reference"
                                type="text"
                                maxLength={100}
                                placeholder="Ex. HP15-FD0"
                                value={formulaire.reference}
                                onChange={handleChange}
                                aria-invalid={!!erreurs.reference}
                                aria-describedby="reference-error"
                                className={`${classeInput} ${bordure("reference")}`}
                            />
                        </Champ>

                        <Champ id="nom" label="Nom du produit" erreur={erreurs.nom}>
                            <input
                                id="nom"
                                name="nom"
                                type="text"
                                maxLength={180}
                                placeholder="Ex. Ordinateur portable HP 15"
                                value={formulaire.nom}
                                onChange={handleChange}
                                aria-invalid={!!erreurs.nom}
                                aria-describedby="nom-error"
                                className={`${classeInput} ${bordure("nom")}`}
                            />
                        </Champ>

                        <Champ id="marque" label="Marque (facultatif)" erreur={erreurs.marque}>
                            <input id="marque" name="marque" type="text" maxLength={100} value={formulaire.marque} onChange={handleChange} className={`${classeInput} ${bordure("marque")}`} />
                        </Champ>

                        <Champ id="modele" label="Modèle (facultatif)" erreur={erreurs.modele}>
                            <input id="modele" name="modele" type="text" maxLength={100} value={formulaire.modele} onChange={handleChange} className={`${classeInput} ${bordure("modele")}`} />
                        </Champ>

                        <Champ id="prix" label="Prix en FCFA (facultatif)" erreur={erreurs.prix}>
                            <input
                                id="prix"
                                name="prix"
                                type="number"
                                min="0"
                                step="1"
                                inputMode="numeric"
                                placeholder="Ex. 450000"
                                value={formulaire.prix}
                                onChange={handleChange}
                                aria-invalid={!!erreurs.prix}
                                aria-describedby="prix-error"
                                className={`${classeInput} ${bordure("prix")} tabular-nums`}
                            />
                        </Champ>

                        <div className="md:col-span-2">
                            <Champ id="description" label="Description (facultatif)" erreur={erreurs.description}>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={3}
                                    value={formulaire.description}
                                    onChange={handleChange}
                                    className={`${classeInput} ${bordure("description")} resize-y`}
                                />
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

            {/* Recherche */}
            <div className="relative w-full max-w-[420px]">
                <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-md top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                >
                    search
                </span>
                <input
                    type="search"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                    placeholder="Nom, référence, marque…"
                    aria-label="Rechercher un produit"
                    className="w-full pl-2xl pr-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
            </div>

            {/* Onglets */}
            <div role="tablist" aria-label="Filtrer les produits" className="flex flex-wrap gap-sm border-b border-outline-variant">
                {onglets.map((o) => {
                    const actif = o.id === ongletActif;
                    return (
                        <button
                            key={o.id}
                            type="button"
                            role="tab"
                            aria-selected={actif}
                            onClick={() => setOngletActif(o.id)}
                            className={`px-md py-sm font-label text-label-lg border-b-2 -mb-px transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${actif ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            {o.libelle} <span className="font-body text-body-sm tabular-nums">({dansOnglet(o).length})</span>
                        </button>
                    );
                })}
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && affiches.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">
                    {produits.length === 0 ? "Votre catalogue est vide : ajoutez votre premier produit." : "Aucun produit dans cette catégorie."}
                </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-md max-w-[1100px]">
                {affiches.map((p) => (
                    <article
                        key={p.id}
                        className={`bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-col gap-sm ${p.statut === "ACTIF" ? "" : "opacity-70"
                            }`}
                    >
                        <div className="flex items-start justify-between gap-sm">
                            <div className="flex flex-col min-w-0">
                                <h3 className="font-headline text-headline-sm text-primary">{p.nom}</h3>
                                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">Réf. {p.reference}</span>
                            </div>
                            {p.statut !== "ACTIF" && (
                                <span className="px-sm py-xs rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm shrink-0">
                                    Désactivé
                                </span>
                            )}
                        </div>
                        <span className="font-body text-body-sm text-on-surface-variant">
                            {[p.marque, p.modele].filter(Boolean).join(" · ") || "—"}
                            {p.prix !== null && ` · ${montantFcfa(p.prix)}`} · {p.vendus} vendu{p.vendus > 1 ? "s" : ""}
                        </span>
                        <div className="flex flex-wrap gap-sm pt-xs">
                            <button
                                type="button"
                                onClick={() => ouvrirEdition(p)}
                                className="inline-flex items-center justify-center px-md py-xs rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                Modifier
                            </button>
                            <button
                                type="button"
                                onClick={() => basculer(p)}
                                className="inline-flex items-center justify-center px-md py-xs rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                {p.statut === "ACTIF" ? "Désactiver" : "Réactiver"}
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}