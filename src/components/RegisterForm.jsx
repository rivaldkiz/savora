import { useState } from "react";
import Champ, { classeInput } from "./Champ";
import PasswordInput from "./PasswordInput";

/**
 * RegisterForm
 * Formulaire d'inscription client. Envoie les données à l'API Drogon.
 * Props : onSucces (fonction appelée quand le compte est créé)
 */

// À adapter à ton API
const URL_INSCRIPTION = "/api/v1/auth/register";

const valeursInitiales = {
    nom: "",
    email: "",
    telephone: "",
    password: "",
    confirmation: "",
    accepte: false,
};

// Niveaux de robustesse : classe de la barre et texte
const niveaux = [
    { texte: "—", classe: "bg-surface-container" },
    { texte: "Faible", classe: "bg-error" },
    { texte: "Moyenne", classe: "bg-warning" },
    { texte: "Forte", classe: "bg-success" },
];

export default function RegisterForm({ onSucces }) {
    const [valeurs, setValeurs] = useState(valeursInitiales);
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [chargement, setChargement] = useState(false);

    // Règles du mot de passe (recalculées à chaque frappe)
    const regles = [
        { texte: "8 caractères minimum", ok: valeurs.password.length >= 8 },
        { texte: "Une majuscule", ok: /[A-Z]/.test(valeurs.password) },
        { texte: "Un chiffre", ok: /[0-9]/.test(valeurs.password) },
    ];
    const score = valeurs.password ? regles.filter((r) => r.ok).length : 0;

    // Met à jour le champ modifié
    function handleChange(e) {
        const { name, value, type, checked } = e.target;
        setValeurs({ ...valeurs, [name]: type === "checkbox" ? checked : value });
    }

    // Vérifie les champs, retourne un objet { champ: "message" }
    function valider() {
        const e = {};
        if (!valeurs.nom.trim()) e.nom = "Le nom complet est obligatoire.";
        if (!/^\S+@\S+\.\S+$/.test(valeurs.email)) e.email = "Adresse e-mail invalide.";
        if (!/^\d{9}$/.test(valeurs.telephone.replace(/\s/g, "")))
            e.telephone = "Le numéro doit contenir 9 chiffres.";
        if (regles.some((r) => !r.ok)) e.password = "Le mot de passe ne respecte pas toutes les règles.";
        if (valeurs.confirmation !== valeurs.password)
            e.confirmation = "Les mots de passe ne correspondent pas.";
        if (!valeurs.accepte) e.accepte = "Vous devez accepter les conditions pour continuer.";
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
            const reponse = await fetch(URL_INSCRIPTION, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nom: valeurs.nom.trim(),
                    email: valeurs.email.trim(),
                    telephone: "+237" + valeurs.telephone.replace(/\s/g, ""),
                    password: valeurs.password,
                }),
            });
            const data = await reponse.json().catch(() => ({}));

            if (reponse.ok) {
                onSucces?.(data);
            } else {
                // L'API peut renvoyer { message, errors: { email: "..." } }
                setErreurs(data.errors || {});
                setErreurGlobale(
                    data.message || "Une erreur est survenue lors de la création du compte. Veuillez vérifier vos informations."
                );
            }
        } catch {
            setErreurGlobale("Impossible de joindre le serveur. Vérifiez votre connexion.");
        } finally {
            setChargement(false);
        }
    }

    // Bordure rouge si le champ a une erreur
    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <main className="lg:col-span-7 bg-surface px-md py-lg sm:px-lg lg:px-2xl flex items-center justify-center">
            <div className="w-full max-w-[460px]">
                <section
                    aria-labelledby="signup-title"
                    className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg"
                >
                    <header className="flex flex-col gap-xs">
                        <h2 id="signup-title" className="font-headline text-headline-lg text-on-surface">
                            Créer un compte
                        </h2>
                        <p className="font-body text-body-md text-on-surface-variant">
                            Rejoignez SAVora gratuitement
                        </p>
                    </header>

                    {/* Erreur globale */}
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
                        {/* Nom complet */}
                        <Champ id="nom" label="Nom complet" erreur={erreurs.nom}>
                            <input
                                id="nom"
                                name="nom"
                                type="text"
                                autoComplete="name"
                                placeholder="Ex. Aminata Ngono"
                                value={valeurs.nom}
                                onChange={handleChange}
                                aria-invalid={!!erreurs.nom}
                                aria-describedby="nom-error"
                                className={`${classeInput} ${bordure("nom")}`}
                            />
                        </Champ>

                        {/* E-mail */}
                        <Champ id="email" label="Adresse e-mail" erreur={erreurs.email}>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                inputMode="email"
                                placeholder="aminata.ngono@exemple.cm"
                                value={valeurs.email}
                                onChange={handleChange}
                                aria-invalid={!!erreurs.email}
                                aria-describedby="email-error"
                                className={`${classeInput} ${bordure("email")}`}
                            />
                        </Champ>

                        {/* Téléphone avec préfixe +237 */}
                        <Champ id="telephone" label="Téléphone" erreur={erreurs.telephone}>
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
                                    autoComplete="tel-national"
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

                        {/* Mot de passe + robustesse + règles */}
                        <Champ id="password" label="Mot de passe" erreur={erreurs.password}>
                            <PasswordInput
                                id="password"
                                name="password"
                                placeholder="Créez un mot de passe"
                                valeur={valeurs.password}
                                onChange={handleChange}
                                invalide={!!erreurs.password}
                                ariaDescribedby="password-rules password-error"
                            />

                            <div className="flex flex-col gap-xs pt-xs" aria-live="polite">
                                <div className="flex items-center justify-between gap-sm">
                                    <div className="grid grid-cols-3 gap-xs flex-1" aria-hidden="true">
                                        {[1, 2, 3].map((n) => (
                                            <span
                                                key={n}
                                                className={`h-1.5 rounded-full transition-colors duration-state-change ${score >= n ? niveaux[score].classe : "bg-surface-container"
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="font-label text-label-sm text-on-surface-variant">
                                        Robustesse : {niveaux[score].texte}
                                    </span>
                                </div>

                                <ul
                                    id="password-rules"
                                    className="flex flex-wrap gap-x-md gap-y-xs font-body text-body-sm text-on-surface-variant"
                                >
                                    {regles.map((regle) => (
                                        <li key={regle.texte} className="inline-flex items-center gap-xs">
                                            <span
                                                className={`material-symbols-outlined text-[15px] ${regle.ok ? "text-success" : "text-outline"}`}
                                                aria-hidden="true"
                                            >
                                                {regle.ok ? "check_circle" : "radio_button_unchecked"}
                                            </span>
                                            <span>{regle.texte}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Champ>

                        {/* Confirmation */}
                        <Champ id="confirmation" label="Confirmer le mot de passe" erreur={erreurs.confirmation}>
                            <PasswordInput
                                id="confirmation"
                                name="confirmation"
                                placeholder="Saisissez à nouveau le mot de passe"
                                valeur={valeurs.confirmation}
                                onChange={handleChange}
                                invalide={!!erreurs.confirmation}
                                ariaDescribedby="confirmation-error"
                            />
                        </Champ>

                        {/* Conditions d'utilisation */}
                        <div className="flex flex-col gap-xs">
                            <label htmlFor="accepte" className="inline-flex items-start gap-sm cursor-pointer">
                                <input
                                    id="accepte"
                                    name="accepte"
                                    type="checkbox"
                                    checked={valeurs.accepte}
                                    onChange={handleChange}
                                    aria-describedby="accepte-error"
                                    className="mt-xs w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-2 focus:ring-primary focus:ring-offset-0"
                                />
                                <span className="font-body text-body-sm text-on-surface">
                                    J'accepte les{" "}
                                    <a
                                        href="/conditions-utilisation"
                                        className="font-label text-label-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                                    >
                                        conditions d'utilisation
                                    </a>{" "}
                                    et la{" "}
                                    <a
                                        href="/confidentialite"
                                        className="font-label text-label-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                                    >
                                        politique de confidentialité
                                    </a>
                                    .
                                </span>
                            </label>
                            {erreurs.accepte && (
                                <span id="accepte-error" role="alert" className="font-body text-body-sm text-error-text">
                                    {erreurs.accepte}
                                </span>
                            )}
                        </div>

                        {/* Bouton principal */}
                        <button
                            type="submit"
                            disabled={chargement}
                            className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {chargement && (
                                <svg
                                    className="animate-spin w-4 h-4 text-on-primary"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                    />
                                </svg>
                            )}
                            <span>{chargement ? "Création en cours…" : "Créer mon compte"}</span>
                        </button>

                        <p className="font-body text-body-sm text-on-surface-variant text-center">
                            Vous représentez une entreprise ? Créez d'abord votre compte, vous pourrez enregistrer votre entreprise ensuite.
                        </p>
                    </form>

                    <footer className="pt-md border-t border-outline-variant text-center">
                        <p className="font-body text-body-sm text-on-surface-variant">
                            Déjà un compte ?{" "}
                            <a
                                href="/connexion"
                                className="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                            >
                                Se connecter
                            </a>
                        </p>
                    </footer>
                </section>
            </div>
        </main>
    );
}