import { useState } from "react";
import { Link, useOutletContext } from "react-router";
import Champ, { classeInput } from "../components/Champ";
import { api } from "../lib/api";

/**
 * NouvelleEntreprise
 * Formulaire d'enregistrement d'une entreprise : le créateur en devient l'administrateur.
 */

const secteurs = ["Commerce général", "Électronique", "Électroménager", "Informatique", "Téléphonie", "Automobile", "Mobilier"];

const valeursInitiales = {
    nom: "",
    nomCommercial: "",
    secteur: "",
    email: "",
    telephone: "",
    ville: "",
    adresse: "",
};

export default function NouvelleEntreprise() {
    const { actualiser, memberships } = useOutletContext();
    const [valeurs, setValeurs] = useState(valeursInitiales);
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [chargement, setChargement] = useState(false);
    const [creee, setCreee] = useState(""); // nom de l'entreprise une fois créée

    function handleChange(e) {
        setValeurs({ ...valeurs, [e.target.name]: e.target.value });
    }

    function valider() {
        const e = {};
        if (!valeurs.nom.trim()) e.nom = "Le nom de l'entreprise est obligatoire.";
        if (valeurs.email.trim() && !/^\S+@\S+\.\S+$/.test(valeurs.email.trim())) e.email = "Adresse e-mail invalide.";
        if (valeurs.telephone.trim() && !/^\d{9}$/.test(valeurs.telephone.replace(/\s/g, "")))
            e.telephone = "Le numéro doit contenir 9 chiffres.";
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
            const data = await api("/api/v1/entreprises", {
                method: "POST",
                body: JSON.stringify({
                    nom: valeurs.nom.trim(),
                    nom_commercial: valeurs.nomCommercial.trim(),
                    secteur_activite: valeurs.secteur.trim(),
                    email: valeurs.email.trim(),
                    telephone: valeurs.telephone.trim() ? "+237" + valeurs.telephone.replace(/\s/g, "") : "",
                    ville: valeurs.ville.trim(),
                    adresse: valeurs.adresse.trim(),
                }),
            });
            setCreee(data.nom);
            actualiser(); // l'entreprise apparaît dans le sélecteur d'espace
        } catch (err) {
            setErreurs(err.data?.errors || {});
            setErreurGlobale(err.message);
        } finally {
            setChargement(false);
        }
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    // Écran de confirmation
    if (creee) {
        return (
            <main className="flex-1 w-full px-md sm:px-xl py-xl">
                <section
                    role="status"
                    className="w-full max-w-[560px] bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg items-center text-center"
                >
                    <span
                        className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center"
                        aria-hidden="true"
                    >
                        <span className="material-symbols-outlined text-[28px]">check_circle</span>
                    </span>
                    <div className="flex flex-col gap-xs">
                        <h1 className="font-headline text-headline-lg text-on-surface">Entreprise enregistrée</h1>
                        <p className="font-body text-body-md text-on-surface-variant">
                            {creee} est créée et vous en êtes l'administrateur. Elle apparaît désormais dans le sélecteur d'espace,
                            en haut de la page.
                        </p>
                    </div>
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        Retour au tableau de bord
                    </Link>
                </section>
            </main>
        );
    }

    // Une seule entreprise par compte pour le moment
    const entrepriseExistante = memberships.find((m) => m.role === "ADMIN_ENTREPRISE");
    if (entrepriseExistante) {
        return (
            <main className="flex-1 w-full px-md sm:px-xl py-xl">
                <section className="w-full max-w-[560px] bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg">
                    <div className="flex flex-col gap-xs">
                        <h1 className="font-headline text-headline-lg text-on-surface">Entreprise déjà enregistrée</h1>
                        <p className="font-body text-body-md text-on-surface-variant">
                            Vous avez déjà enregistré « {entrepriseExistante.entreprise_nom} ». Pour le moment, un compte ne peut
                            enregistrer qu'une seule entreprise.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-sm">
                        <Link
                            to={`/entreprise/${entrepriseExistante.entreprise_id}`}
                            className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        >
                            Ouvrir mon entreprise
                        </Link>
                        <Link
                            to="/dashboard"
                            className="inline-flex items-center justify-center px-lg py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low"
                        >
                            Retour à mon espace
                        </Link>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[720px] flex flex-col gap-lg">
                <Link to="/dashboard" className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Tableau de bord
                </Link>

                <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg">
                    <header className="flex flex-col gap-xs">
                        <h1 className="font-headline text-headline-lg text-on-surface">Enregistrer mon entreprise</h1>
                        <p className="font-body text-body-md text-on-surface-variant">
                            Vous en deviendrez l'administrateur et pourrez ensuite gérer ses produits, ses ventes et ses membres.
                        </p>
                    </header>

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
                        <Champ id="nom" label="Nom de l'entreprise" erreur={erreurs.nom}>
                            <input
                                id="nom"
                                name="nom"
                                type="text"
                                maxLength={150}
                                placeholder="Ex. TechniPlus Douala"
                                value={valeurs.nom}
                                onChange={handleChange}
                                aria-invalid={!!erreurs.nom}
                                aria-describedby="nom-error"
                                className={`${classeInput} ${bordure("nom")}`}
                            />
                        </Champ>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                            <Champ id="nomCommercial" label="Nom commercial (facultatif)" erreur={erreurs.nom_commercial}>
                                <input
                                    id="nomCommercial"
                                    name="nomCommercial"
                                    type="text"
                                    maxLength={150}
                                    placeholder="Ex. TechniPlus"
                                    value={valeurs.nomCommercial}
                                    onChange={handleChange}
                                    className={`${classeInput} ${bordure("nom_commercial")}`}
                                />
                            </Champ>

                            <Champ id="secteur" label="Secteur d'activité (facultatif)" erreur={erreurs.secteur_activite}>
                                <input
                                    id="secteur"
                                    name="secteur"
                                    type="text"
                                    list="liste-secteurs"
                                    maxLength={120}
                                    placeholder="Ex. Électronique"
                                    value={valeurs.secteur}
                                    onChange={handleChange}
                                    className={`${classeInput} ${bordure("secteur_activite")}`}
                                />
                                <datalist id="liste-secteurs">
                                    {secteurs.map((s) => (
                                        <option key={s} value={s} />
                                    ))}
                                </datalist>
                            </Champ>
                        </div>

                        <Champ id="email" label="E-mail de l'entreprise (facultatif)" erreur={erreurs.email}>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                inputMode="email"
                                placeholder="contact@techniplus.cm"
                                value={valeurs.email}
                                onChange={handleChange}
                                aria-invalid={!!erreurs.email}
                                aria-describedby="email-error"
                                className={`${classeInput} ${bordure("email")}`}
                            />
                        </Champ>

                        <Champ id="telephone" label="Téléphone (facultatif)" erreur={erreurs.telephone}>
                            <div
                                className={`flex items-stretch rounded border bg-surface-container-lowest focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 ${bordure("telephone")}`}
                            >
                                <span
                                    className="inline-flex items-center px-md bg-surface-container-low border-r border-outline-variant text-on-surface-variant font-label text-label-md rounded-l select-none tabular-nums"
                                    aria-hidden="true"
                                >
                                    +237
                                </span>
                                <input
                                    id="telephone"
                                    name="telephone"
                                    type="tel"
                                    inputMode="numeric"
                                    placeholder="6XX XXX XXX"
                                    value={valeurs.telephone}
                                    onChange={handleChange}
                                    aria-invalid={!!erreurs.telephone}
                                    aria-describedby="telephone-error"
                                    className="w-full px-md py-sm rounded-r border-0 bg-transparent text-on-surface font-body text-body-md placeholder:text-outline focus:ring-0 focus:outline-none tabular-nums"
                                />
                            </div>
                        </Champ>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                            <Champ id="ville" label="Ville (facultatif)" erreur={erreurs.ville}>
                                <input
                                    id="ville"
                                    name="ville"
                                    type="text"
                                    maxLength={100}
                                    placeholder="Ex. Douala"
                                    value={valeurs.ville}
                                    onChange={handleChange}
                                    className={`${classeInput} ${bordure("ville")}`}
                                />
                            </Champ>

                            <Champ id="adresse" label="Adresse (facultatif)" erreur={erreurs.adresse}>
                                <input
                                    id="adresse"
                                    name="adresse"
                                    type="text"
                                    maxLength={255}
                                    placeholder="Ex. Rue de la Joie, Akwa"
                                    value={valeurs.adresse}
                                    onChange={handleChange}
                                    className={`${classeInput} ${bordure("adresse")}`}
                                />
                            </Champ>
                        </div>

                        <div className="flex flex-wrap gap-sm pt-sm">
                            <button
                                type="submit"
                                disabled={chargement}
                                className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {chargement ? "Enregistrement…" : "Enregistrer mon entreprise"}
                            </button>
                            <Link
                                to="/dashboard"
                                className="inline-flex items-center justify-center px-lg py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low"
                            >
                                Annuler
                            </Link>
                        </div>
                    </form>
                </section>
            </div>
        </main>
    );
}