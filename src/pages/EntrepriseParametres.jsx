import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router";
import Champ, { classeInput } from "../components/Champ";
import useApi from "../hooks/useApi";
import { api, apiFichier } from "../lib/api";
import { initiales } from "../lib/format";

/**
 * EntrepriseParametres
 * Logo et informations de l'entreprise. Réservée à l'administrateur de l'entreprise.
 */
const TYPES_IMAGE = ["image/jpeg", "image/png", "image/webp"];

export default function EntrepriseParametres() {
    const { entrepriseId } = useParams();
    const { membreActif, actualiser } = useOutletContext();
    const base = `/api/v1/entreprises/${entrepriseId}`;
    const { data, chargement, erreur, recharger } = useApi(`${base}/informations`);

    const [champs, setChamps] = useState(null);
    const [erreurs, setErreurs] = useState({});
    const [message, setMessage] = useState({ texte: "", erreur: false });
    const [messageLogo, setMessageLogo] = useState({ texte: "", erreur: false });
    const [enCours, setEnCours] = useState(false);
    const [envoiLogo, setEnvoiLogo] = useState(false);

    // Remplit le formulaire quand les informations arrivent
    useEffect(() => {
        if (data && champs === null) {
            setChamps({
                nom: data.nom,
                nomCommercial: data.nom_commercial || "",
                secteur: data.secteur_activite || "",
                email: data.email || "",
                telephone: (data.telephone || "").replace(/^\+237/, ""),
                ville: data.ville || "",
                adresse: data.adresse || "",
            });
        }
    }, [data, champs]);

    if (membreActif.role !== "ADMIN_ENTREPRISE") {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-on-surface">
                    Seul l'administrateur de l'entreprise peut modifier ses paramètres.
                </p>
            </main>
        );
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
            </main>
        );
    }
    if (chargement || !champs) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }

    function handleChange(e) {
        setChamps({ ...champs, [e.target.name]: e.target.value });
    }

    async function choisirLogo(e) {
        const fichier = e.target.files[0];
        e.target.value = "";
        if (!fichier) return;
        if (!TYPES_IMAGE.includes(fichier.type)) {
            setMessageLogo({ texte: "Utilisez une image JPG, PNG ou WebP.", erreur: true });
            return;
        }
        if (fichier.size > 2 * 1024 * 1024) {
            setMessageLogo({ texte: "L'image doit peser 2 Mo au maximum.", erreur: true });
            return;
        }
        setEnvoiLogo(true);
        try {
            const reponse = await apiFichier(`${base}/logo`, fichier);
            setMessageLogo({ texte: reponse.message, erreur: false });
            actualiser();
            recharger();
        } catch (err) {
            setMessageLogo({ texte: err.data?.errors?.fichier || err.message, erreur: true });
        } finally {
            setEnvoiLogo(false);
        }
    }

    async function supprimerLogo() {
        setMessageLogo({ texte: "", erreur: false });
        try {
            const reponse = await api(`${base}/logo/supprimer`, { method: "POST", body: "{}" });
            setMessageLogo({ texte: reponse.message, erreur: false });
            actualiser();
            recharger();
        } catch (err) {
            setMessageLogo({ texte: err.message, erreur: true });
        }
    }

    async function enregistrer(e) {
        e.preventDefault();
        setErreurs({});
        setMessage({ texte: "", erreur: false });

        const e2 = {};
        if (!champs.nom.trim()) e2.nom = "Le nom de l'entreprise est obligatoire.";
        if (champs.email.trim() && !/^\S+@\S+\.\S+$/.test(champs.email.trim())) e2.email = "Adresse e-mail invalide.";
        if (champs.telephone.trim() && !/^\d{9}$/.test(champs.telephone.replace(/\s/g, "")))
            e2.telephone = "Le numéro doit contenir 9 chiffres.";
        if (Object.keys(e2).length > 0) {
            setErreurs(e2);
            return;
        }

        setEnCours(true);
        try {
            const reponse = await api(`${base}/informations`, {
                method: "POST",
                body: JSON.stringify({
                    nom: champs.nom.trim(),
                    nom_commercial: champs.nomCommercial.trim(),
                    secteur_activite: champs.secteur.trim(),
                    email: champs.email.trim(),
                    telephone: champs.telephone.trim() ? "+237" + champs.telephone.replace(/\s/g, "") : "",
                    ville: champs.ville.trim(),
                    adresse: champs.adresse.trim(),
                }),
            });
            setMessage({ texte: reponse.message, erreur: false });
            actualiser(); // le nom de l'entreprise change dans le menu
        } catch (err) {
            setErreurs(err.data?.errors || {});
            if (!err.data?.errors) setMessage({ texte: err.message, erreur: true });
        } finally {
            setEnCours(false);
        }
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[720px] flex flex-col gap-lg">
                <header className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Paramètres de l'entreprise</h1>
                    <p className="font-body text-body-md text-on-surface-variant">Le logo et les informations de {data.nom}.</p>
                </header>

                {/* Logo */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Logo</h2>
                    <div className="flex flex-wrap items-center gap-lg">
                        {data.logo ? (
                            <img src={data.logo} alt="Logo de l'entreprise" className="w-24 h-24 rounded-md object-cover border border-outline-variant bg-surface-container" />
                        ) : (
                            <span
                                className="w-24 h-24 rounded-md bg-primary text-on-primary flex items-center justify-center font-headline text-headline-md"
                                aria-hidden="true"
                            >
                                {initiales(data.nom)}
                            </span>
                        )}
                        <div className="flex flex-col gap-sm">
                            <div className="flex flex-wrap gap-sm">
                                <label className="inline-flex items-center justify-center px-md py-sm rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low cursor-pointer focus-within:ring-2 focus-within:ring-primary">
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={choisirLogo}
                                        disabled={envoiLogo}
                                        className="sr-only"
                                    />
                                    {envoiLogo ? "Envoi…" : data.logo ? "Changer le logo" : "Ajouter un logo"}
                                </label>
                                {data.logo && (
                                    <button
                                        type="button"
                                        onClick={supprimerLogo}
                                        className="inline-flex items-center justify-center px-md py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                    >
                                        Supprimer
                                    </button>
                                )}
                            </div>
                            <span className="font-body text-body-sm text-on-surface-variant">JPG, PNG ou WebP, 2 Mo maximum.</span>
                        </div>
                    </div>
                    {messageLogo.texte && (
                        <p
                            role={messageLogo.erreur ? "alert" : "status"}
                            className={`font-body text-body-sm p-sm rounded ${messageLogo.erreur ? "text-on-error-container bg-error-container" : "text-on-success-container bg-success-container"
                                }`}
                        >
                            {messageLogo.texte}
                        </p>
                    )}
                </section>

                {/* Informations */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Informations</h2>
                    {message.texte && (
                        <p
                            role={message.erreur ? "alert" : "status"}
                            className={`font-body text-body-sm p-sm rounded ${message.erreur ? "text-on-error-container bg-error-container" : "text-on-success-container bg-success-container"
                                }`}
                        >
                            {message.texte}
                        </p>
                    )}

                    <form onSubmit={enregistrer} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-md">
                        <div className="md:col-span-2">
                            <Champ id="nom" label="Nom de l'entreprise" erreur={erreurs.nom}>
                                <input id="nom" name="nom" type="text" maxLength={150} value={champs.nom} onChange={handleChange} aria-describedby="nom-error" className={`${classeInput} ${bordure("nom")}`} />
                            </Champ>
                        </div>
                        <Champ id="nomCommercial" label="Nom commercial" erreur={erreurs.nom_commercial}>
                            <input id="nomCommercial" name="nomCommercial" type="text" maxLength={150} value={champs.nomCommercial} onChange={handleChange} className={`${classeInput} ${bordure("nom_commercial")}`} />
                        </Champ>
                        <Champ id="secteur" label="Secteur d'activité" erreur={erreurs.secteur_activite}>
                            <input id="secteur" name="secteur" type="text" maxLength={120} value={champs.secteur} onChange={handleChange} className={`${classeInput} ${bordure("secteur_activite")}`} />
                        </Champ>
                        <Champ id="email" label="E-mail de l'entreprise" erreur={erreurs.email}>
                            <input id="email" name="email" type="email" inputMode="email" value={champs.email} onChange={handleChange} aria-describedby="email-error" className={`${classeInput} ${bordure("email")}`} />
                        </Champ>
                        <Champ id="telephone" label="Téléphone" erreur={erreurs.telephone}>
                            <div className={`flex items-stretch rounded border bg-surface-container-lowest focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 ${bordure("telephone")}`}>
                                <span className="inline-flex items-center px-md bg-surface-container-low border-r border-outline-variant text-on-surface-variant font-label text-label-md rounded-l select-none tabular-nums" aria-hidden="true">
                                    +237
                                </span>
                                <input id="telephone" name="telephone" type="tel" inputMode="numeric" placeholder="6XX XXX XXX" value={champs.telephone} onChange={handleChange} aria-describedby="telephone-error" className="w-full px-md py-sm rounded-r border-0 bg-transparent text-on-surface font-body text-body-md placeholder:text-outline focus:ring-0 focus:outline-none tabular-nums" />
                            </div>
                        </Champ>
                        <Champ id="ville" label="Ville" erreur={erreurs.ville}>
                            <input id="ville" name="ville" type="text" maxLength={100} value={champs.ville} onChange={handleChange} className={`${classeInput} ${bordure("ville")}`} />
                        </Champ>
                        <Champ id="adresse" label="Adresse" erreur={erreurs.adresse}>
                            <input id="adresse" name="adresse" type="text" maxLength={255} value={champs.adresse} onChange={handleChange} className={`${classeInput} ${bordure("adresse")}`} />
                        </Champ>
                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                disabled={enCours}
                                className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {enCours ? "Enregistrement…" : "Enregistrer"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </main>
    );
}