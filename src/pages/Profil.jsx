import { useRef, useState } from "react";
import { useOutletContext } from "react-router";
import Avatar from "../components/Avatar";
import Champ, { classeInput } from "../components/Champ";
import PasswordInput from "../components/PasswordInput";
import { api, apiFichier } from "../lib/api";

/**
 * Profil
 * Photo, informations personnelles et mot de passe de l'utilisateur connecté.
 */
const TYPES_IMAGE = ["image/jpeg", "image/png", "image/webp"];

function Message({ message }) {
    if (!message.texte) return null;
    return (
        <p
            role={message.erreur ? "alert" : "status"}
            className={`font-body text-body-sm p-sm rounded ${message.erreur ? "text-on-error-container bg-error-container" : "text-on-success-container bg-success-container"
                }`}
        >
            {message.texte}
        </p>
    );
}

export default function Profil() {
    const { utilisateur, actualiser } = useOutletContext();

    // ---- Photo
    const [messagePhoto, setMessagePhoto] = useState({ texte: "", erreur: false });
    const [envoiPhoto, setEnvoiPhoto] = useState(false);
    const champFichier = useRef(null);

    async function choisirPhoto(e) {
        const fichier = e.target.files[0];
        e.target.value = ""; // permet de rechoisir le même fichier
        if (!fichier) return;
        if (!TYPES_IMAGE.includes(fichier.type)) {
            setMessagePhoto({ texte: "Utilisez une image JPG, PNG ou WebP.", erreur: true });
            return;
        }
        if (fichier.size > 2 * 1024 * 1024) {
            setMessagePhoto({ texte: "L'image doit peser 2 Mo au maximum.", erreur: true });
            return;
        }
        setEnvoiPhoto(true);
        try {
            const reponse = await apiFichier("/api/v1/profil/photo", fichier);
            setMessagePhoto({ texte: reponse.message, erreur: false });
            actualiser();
        } catch (err) {
            setMessagePhoto({ texte: err.data?.errors?.fichier || err.message, erreur: true });
        } finally {
            setEnvoiPhoto(false);
        }
    }

    async function supprimerPhoto() {
        setMessagePhoto({ texte: "", erreur: false });
        try {
            const reponse = await api("/api/v1/profil/photo/supprimer", { method: "POST", body: "{}" });
            setMessagePhoto({ texte: reponse.message, erreur: false });
            actualiser();
        } catch (err) {
            setMessagePhoto({ texte: err.message, erreur: true });
        }
    }

    // ---- Informations
    const [infos, setInfos] = useState({
        nom: utilisateur.nom,
        email: utilisateur.email,
        telephone: (utilisateur.telephone || "").replace(/^\+237/, ""),
        motDePasseActuel: "",
    });
    const [erreursInfos, setErreursInfos] = useState({});
    const [messageInfos, setMessageInfos] = useState({ texte: "", erreur: false });
    const [enCoursInfos, setEnCoursInfos] = useState(false);
    const emailChange = infos.email.trim().toLowerCase() !== utilisateur.email.toLowerCase();

    async function enregistrerInfos(e) {
        e.preventDefault();
        setErreursInfos({});
        setMessageInfos({ texte: "", erreur: false });

        const e2 = {};
        if (!infos.nom.trim()) e2.nom = "Le nom est obligatoire.";
        if (!/^\S+@\S+\.\S+$/.test(infos.email.trim())) e2.email = "Adresse e-mail invalide.";
        if (infos.telephone.trim() && !/^\d{9}$/.test(infos.telephone.replace(/\s/g, "")))
            e2.telephone = "Le numéro doit contenir 9 chiffres.";
        if (emailChange && !infos.motDePasseActuel) e2.mot_de_passe_actuel = "Saisissez votre mot de passe pour changer d'adresse e-mail.";
        if (Object.keys(e2).length > 0) {
            setErreursInfos(e2);
            return;
        }

        setEnCoursInfos(true);
        try {
            const reponse = await api("/api/v1/profil", {
                method: "POST",
                body: JSON.stringify({
                    nom: infos.nom.trim(),
                    email: infos.email.trim(),
                    telephone: infos.telephone.trim() ? "+237" + infos.telephone.replace(/\s/g, "") : "",
                    mot_de_passe_actuel: infos.motDePasseActuel,
                }),
            });
            setMessageInfos({ texte: reponse.message, erreur: false });
            setInfos((i) => ({ ...i, motDePasseActuel: "" }));
            actualiser();
        } catch (err) {
            setErreursInfos(err.data?.errors || {});
            if (!err.data?.errors) setMessageInfos({ texte: err.message, erreur: true });
        } finally {
            setEnCoursInfos(false);
        }
    }

    // ---- Mot de passe
    const [mdp, setMdp] = useState({ actuel: "", nouveau: "", confirmation: "" });
    const [erreursMdp, setErreursMdp] = useState({});
    const [messageMdp, setMessageMdp] = useState({ texte: "", erreur: false });
    const [enCoursMdp, setEnCoursMdp] = useState(false);
    const regles = [
        { texte: "8 caractères minimum", ok: mdp.nouveau.length >= 8 },
        { texte: "Une majuscule", ok: /[A-Z]/.test(mdp.nouveau) },
        { texte: "Un chiffre", ok: /[0-9]/.test(mdp.nouveau) },
    ];

    async function changerMotDePasse(e) {
        e.preventDefault();
        setErreursMdp({});
        setMessageMdp({ texte: "", erreur: false });

        const e2 = {};
        if (!mdp.actuel) e2.actuel = "Saisissez votre mot de passe actuel.";
        if (regles.some((r) => !r.ok)) e2.nouveau = "Le nouveau mot de passe ne respecte pas toutes les règles.";
        if (mdp.confirmation !== mdp.nouveau) e2.confirmation = "Les mots de passe ne correspondent pas.";
        if (Object.keys(e2).length > 0) {
            setErreursMdp(e2);
            return;
        }

        setEnCoursMdp(true);
        try {
            const reponse = await api("/api/v1/profil/mot-de-passe", {
                method: "POST",
                body: JSON.stringify({ actuel: mdp.actuel, nouveau: mdp.nouveau }),
            });
            setMessageMdp({ texte: reponse.message, erreur: false });
            setMdp({ actuel: "", nouveau: "", confirmation: "" });
        } catch (err) {
            setErreursMdp(err.data?.errors || {});
            if (!err.data?.errors) setMessageMdp({ texte: err.message, erreur: true });
        } finally {
            setEnCoursMdp(false);
        }
    }

    const bordure = (erreurs, champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");
    const classeBouton =
        "inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[720px] flex flex-col gap-lg">
                <header className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Mon profil</h1>
                    <p className="font-body text-body-md text-on-surface-variant">Vos informations personnelles et votre sécurité.</p>
                </header>

                {/* Photo */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Photo de profil</h2>
                    <div className="flex flex-wrap items-center gap-lg">
                        <Avatar nom={utilisateur.nom} photo={utilisateur.photo} classe="w-24 h-24 text-headline-md" />
                        <div className="flex flex-col gap-sm">
                            <div className="flex flex-wrap gap-sm">
                                <label className="inline-flex items-center justify-center px-md py-sm rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low cursor-pointer focus-within:ring-2 focus-within:ring-primary">
                                    <input
                                        ref={champFichier}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={choisirPhoto}
                                        disabled={envoiPhoto}
                                        className="sr-only"
                                    />
                                    {envoiPhoto ? "Envoi…" : utilisateur.photo ? "Changer la photo" : "Ajouter une photo"}
                                </label>
                                {utilisateur.photo && (
                                    <button
                                        type="button"
                                        onClick={supprimerPhoto}
                                        className="inline-flex items-center justify-center px-md py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                    >
                                        Supprimer
                                    </button>
                                )}
                            </div>
                            <span className="font-body text-body-sm text-on-surface-variant">JPG, PNG ou WebP, 2 Mo maximum.</span>
                        </div>
                    </div>
                    <Message message={messagePhoto} />
                </section>

                {/* Informations */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Informations personnelles</h2>
                    <Message message={messageInfos} />

                    <form onSubmit={enregistrerInfos} noValidate className="flex flex-col gap-md">
                        <Champ id="nom" label="Nom complet" erreur={erreursInfos.nom}>
                            <input
                                id="nom"
                                type="text"
                                autoComplete="name"
                                value={infos.nom}
                                onChange={(e) => setInfos({ ...infos, nom: e.target.value })}
                                aria-describedby="nom-error"
                                className={`${classeInput} ${bordure(erreursInfos, "nom")}`}
                            />
                        </Champ>

                        <Champ id="email" label="Adresse e-mail" erreur={erreursInfos.email}>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                inputMode="email"
                                value={infos.email}
                                onChange={(e) => setInfos({ ...infos, email: e.target.value })}
                                aria-describedby="email-error"
                                className={`${classeInput} ${bordure(erreursInfos, "email")}`}
                            />
                        </Champ>

                        <Champ id="telephone" label="Téléphone" erreur={erreursInfos.telephone}>
                            <div className={`flex items-stretch rounded border bg-surface-container-lowest focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 ${bordure(erreursInfos, "telephone")}`}>
                                <span className="inline-flex items-center px-md bg-surface-container-low border-r border-outline-variant text-on-surface-variant font-label text-label-md rounded-l select-none tabular-nums" aria-hidden="true">
                                    +237
                                </span>
                                <input
                                    id="telephone"
                                    type="tel"
                                    inputMode="numeric"
                                    autoComplete="tel-national"
                                    placeholder="6XX XXX XXX"
                                    value={infos.telephone}
                                    onChange={(e) => setInfos({ ...infos, telephone: e.target.value })}
                                    aria-describedby="telephone-error"
                                    className="w-full px-md py-sm rounded-r border-0 bg-transparent text-on-surface font-body text-body-md placeholder:text-outline focus:ring-0 focus:outline-none tabular-nums"
                                />
                            </div>
                        </Champ>

                        {emailChange && (
                            <Champ id="mdp-email" label="Mot de passe actuel (requis pour changer d'adresse e-mail)" erreur={erreursInfos.mot_de_passe_actuel}>
                                <PasswordInput
                                    id="mdp-email"
                                    name="mdp-email"
                                    placeholder="Votre mot de passe actuel"
                                    valeur={infos.motDePasseActuel}
                                    onChange={(e) => setInfos({ ...infos, motDePasseActuel: e.target.value })}
                                    invalide={!!erreursInfos.mot_de_passe_actuel}
                                    ariaDescribedby="mdp-email-error"
                                    autoComplete="current-password"
                                />
                            </Champ>
                        )}

                        <div>
                            <button type="submit" disabled={enCoursInfos} className={classeBouton}>
                                {enCoursInfos ? "Enregistrement…" : "Enregistrer"}
                            </button>
                        </div>
                    </form>
                </section>

                {/* Mot de passe */}
                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Mot de passe</h2>
                    <Message message={messageMdp} />

                    <form onSubmit={changerMotDePasse} noValidate className="flex flex-col gap-md">
                        <Champ id="mdp-actuel" label="Mot de passe actuel" erreur={erreursMdp.actuel}>
                            <PasswordInput
                                id="mdp-actuel"
                                name="mdp-actuel"
                                valeur={mdp.actuel}
                                onChange={(e) => setMdp({ ...mdp, actuel: e.target.value })}
                                invalide={!!erreursMdp.actuel}
                                ariaDescribedby="mdp-actuel-error"
                                autoComplete="current-password"
                            />
                        </Champ>

                        <Champ id="mdp-nouveau" label="Nouveau mot de passe" erreur={erreursMdp.nouveau}>
                            <PasswordInput
                                id="mdp-nouveau"
                                name="mdp-nouveau"
                                valeur={mdp.nouveau}
                                onChange={(e) => setMdp({ ...mdp, nouveau: e.target.value })}
                                invalide={!!erreursMdp.nouveau}
                                ariaDescribedby="mdp-regles mdp-nouveau-error"
                            />
                            <ul id="mdp-regles" className="flex flex-wrap gap-x-md gap-y-xs font-body text-body-sm text-on-surface-variant pt-xs">
                                {regles.map((r) => (
                                    <li key={r.texte} className="inline-flex items-center gap-xs">
                                        <span
                                            className={`material-symbols-outlined text-[15px] ${r.ok ? "text-success" : "text-outline"}`}
                                            aria-hidden="true"
                                        >
                                            {r.ok ? "check_circle" : "radio_button_unchecked"}
                                        </span>
                                        {r.texte}
                                    </li>
                                ))}
                            </ul>
                        </Champ>

                        <Champ id="mdp-confirmation" label="Confirmer le nouveau mot de passe" erreur={erreursMdp.confirmation}>
                            <PasswordInput
                                id="mdp-confirmation"
                                name="mdp-confirmation"
                                valeur={mdp.confirmation}
                                onChange={(e) => setMdp({ ...mdp, confirmation: e.target.value })}
                                invalide={!!erreursMdp.confirmation}
                                ariaDescribedby="mdp-confirmation-error"
                            />
                        </Champ>

                        <div>
                            <button type="submit" disabled={enCoursMdp} className={classeBouton}>
                                {enCoursMdp ? "Modification…" : "Changer le mot de passe"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </main>
    );
}