import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import Champ, { classeInput } from "../components/Champ";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { categories } from "../lib/constantes";

/**
 * NouveauTicket
 * Formulaire de création d'un ticket (avec ou sans bien).
 */
export default function NouveauTicket() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const biens = useApi("/api/v1/client/biens");

    const [valeurs, setValeurs] = useState({
        bienId: params.get("bien") || "",
        entrepriseId: "",
        categorie: "",
        titre: "",
        description: "",
    });
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [chargement, setChargement] = useState(false);

    const listeBiens = biens.data ? biens.data.biens : [];
    const bienChoisi = listeBiens.find((b) => String(b.id) === valeurs.bienId);

    // Entreprises chez lesquelles le client a au moins un bien
    const entreprises = [];
    listeBiens.forEach((b) => {
        if (!entreprises.some((e) => e.id === b.entreprise_id)) {
            entreprises.push({ id: b.entreprise_id, nom: b.entreprise });
        }
    });

    function handleChange(e) {
        setValeurs({ ...valeurs, [e.target.name]: e.target.value });
    }

    function valider() {
        const e = {};
        if (!valeurs.bienId && !valeurs.entrepriseId) e.entreprise_id = "Choisissez une entreprise ou un bien.";
        if (!valeurs.categorie) e.categorie = "Choisissez une catégorie.";
        if (!valeurs.titre.trim()) e.titre = "Le titre est obligatoire.";
        if (!valeurs.description.trim()) e.description = "La description est obligatoire.";
        return e;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErreurGlobale("");

        const erreursTrouvees = valider();
        setErreurs(erreursTrouvees);
        if (Object.keys(erreursTrouvees).length > 0) return;

        setChargement(true);
        try {
            const data = await api("/api/v1/client/tickets", {
                method: "POST",
                body: JSON.stringify({
                    bien_client_id: valeurs.bienId ? Number(valeurs.bienId) : null,
                    entreprise_id: !valeurs.bienId && valeurs.entrepriseId ? Number(valeurs.entrepriseId) : null,
                    categorie: valeurs.categorie,
                    titre: valeurs.titre.trim(),
                    description: valeurs.description.trim(),
                }),
            });
            navigate(`/mes-tickets/${data.id}`);
        } catch (err) {
            setErreurs(err.data?.errors || {});
            setErreurGlobale(err.message);
        } finally {
            setChargement(false);
        }
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[720px] flex flex-col gap-lg">
                <Link to="/mes-tickets" className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Mes tickets
                </Link>

                <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg">
                    <header className="flex flex-col gap-xs">
                        <h1 className="font-headline text-headline-lg text-on-surface">Nouveau ticket</h1>
                        <p className="font-body text-body-md text-on-surface-variant">
                            Décrivez votre problème : l'entreprise concernée sera prévenue immédiatement.
                        </p>
                    </header>

                    {biens.chargement && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
                    {biens.erreur && <p className="font-body text-body-sm text-error-text">{biens.erreur}</p>}

                    {!biens.chargement && !biens.erreur && listeBiens.length === 0 && (
                        <p className="font-body text-body-md text-on-surface-variant">
                            Vous n'avez encore aucun bien enregistré. Un ticket doit être lié à une entreprise chez qui vous avez
                            acheté un produit : il apparaîtra ici dès que l'entreprise aura enregistré votre achat.
                        </p>
                    )}

                    {listeBiens.length > 0 && (
                        <>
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

                            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-md">
                                {/* Bien concerné (facultatif) */}
                                <Champ id="bienId" label="Bien concerné (facultatif)" erreur={valeurs.bienId ? erreurs.entreprise_id : undefined}>
                                    <select
                                        id="bienId"
                                        name="bienId"
                                        value={valeurs.bienId}
                                        onChange={handleChange}
                                        className={`${classeInput} ${bordure("entreprise_id")}`}
                                    >
                                        <option value="">Aucun bien en particulier</option>
                                        {listeBiens.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.nom} · {b.entreprise}
                                            </option>
                                        ))}
                                    </select>
                                </Champ>

                                {/* Entreprise : choisie automatiquement si un bien est sélectionné */}
                                {bienChoisi ? (
                                    <p className="font-body text-body-sm text-on-surface-variant">
                                        Entreprise concernée : <span className="font-label text-label-md text-on-surface">{bienChoisi.entreprise}</span>
                                    </p>
                                ) : (
                                    <Champ id="entrepriseId" label="Entreprise" erreur={erreurs.entreprise_id}>
                                        <select
                                            id="entrepriseId"
                                            name="entrepriseId"
                                            value={valeurs.entrepriseId}
                                            onChange={handleChange}
                                            className={`${classeInput} ${bordure("entreprise_id")}`}
                                        >
                                            <option value="">Choisissez une entreprise</option>
                                            {entreprises.map((e) => (
                                                <option key={e.id} value={e.id}>
                                                    {e.nom}
                                                </option>
                                            ))}
                                        </select>
                                    </Champ>
                                )}

                                <Champ id="categorie" label="Catégorie" erreur={erreurs.categorie}>
                                    <select
                                        id="categorie"
                                        name="categorie"
                                        value={valeurs.categorie}
                                        onChange={handleChange}
                                        className={`${classeInput} ${bordure("categorie")}`}
                                    >
                                        <option value="">Choisissez une catégorie</option>
                                        {categories.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </Champ>

                                <Champ id="titre" label="Titre" erreur={erreurs.titre}>
                                    <input
                                        id="titre"
                                        name="titre"
                                        type="text"
                                        maxLength={180}
                                        placeholder="Ex. L'écran ne s'allume plus"
                                        value={valeurs.titre}
                                        onChange={handleChange}
                                        className={`${classeInput} ${bordure("titre")}`}
                                    />
                                </Champ>

                                <Champ id="description" label="Description du problème" erreur={erreurs.description}>
                                    <textarea
                                        id="description"
                                        name="description"
                                        rows={6}
                                        placeholder="Depuis quand ? Que se passe-t-il exactement ?"
                                        value={valeurs.description}
                                        onChange={handleChange}
                                        className={`${classeInput} ${bordure("description")} resize-y`}
                                    />
                                </Champ>

                                <div className="flex flex-wrap gap-sm pt-sm">
                                    <button
                                        type="submit"
                                        disabled={chargement}
                                        className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {chargement ? "Envoi…" : "Envoyer ma demande"}
                                    </button>
                                    <Link
                                        to="/mes-tickets"
                                        className="inline-flex items-center justify-center px-lg py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low"
                                    >
                                        Annuler
                                    </Link>
                                </div>
                            </form>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}