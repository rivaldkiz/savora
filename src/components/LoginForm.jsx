import { useState } from "react";
import Champ, { classeInput } from "./Champ";
import PasswordInput from "./PasswordInput";

/**
 * LoginForm
 * Formulaire de connexion. Envoie e-mail + mot de passe à l'API Drogon.
 * Props : onSucces (fonction appelée avec { user, memberships } après connexion)
 */

const URL_CONNEXION = "/api/v1/auth/login";

export default function LoginForm({ onSucces }) {
    const [valeurs, setValeurs] = useState({ email: "", password: "" });
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [chargement, setChargement] = useState(false);

    // Met à jour le champ modifié
    function handleChange(e) {
        const { name, value } = e.target;
        setValeurs({ ...valeurs, [name]: value });
    }

    // Vérifie les champs, retourne un objet { champ: "message" }
    function valider() {
        const e = {};
        if (!/^\S+@\S+\.\S+$/.test(valeurs.email)) e.email = "Adresse e-mail invalide.";
        if (!valeurs.password) e.password = "Le mot de passe est obligatoire.";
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
            const reponse = await fetch(URL_CONNEXION, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include", // envoie et reçoit le cookie de session
                body: JSON.stringify({
                    email: valeurs.email.trim(),
                    password: valeurs.password,
                }),
            });
            const data = await reponse.json().catch(() => ({}));

            if (reponse.ok) {
                onSucces?.(data);
            } else {
                setErreurGlobale(
                    data.message || "Identifiants incorrects. Vérifiez votre adresse e-mail et votre mot de passe."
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
            <div className="w-full max-w-[440px]">
                <section
                    aria-labelledby="login-title"
                    className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg"
                >
                    <header className="flex flex-col gap-xs">
                        <h2 id="login-title" className="font-headline text-headline-lg text-on-surface">
                            Connexion
                        </h2>
                        <p className="font-body text-body-md text-on-surface-variant">
                            Accédez à votre espace SAVora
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

                        {/* Mot de passe */}
                        <Champ id="password" label="Mot de passe" erreur={erreurs.password}>
                            <PasswordInput
                                id="password"
                                name="password"
                                placeholder="Saisissez votre mot de passe"
                                valeur={valeurs.password}
                                onChange={handleChange}
                                invalide={!!erreurs.password}
                                ariaDescribedby="password-error"
                                autoComplete="current-password"
                            />
                        </Champ>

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
                            <span>{chargement ? "Connexion…" : "Se connecter"}</span>
                        </button>
                    </form>

                    <footer className="pt-md border-t border-outline-variant text-center">
                        <p className="font-body text-body-sm text-on-surface-variant">
                            Pas encore de compte ?{" "}
                            <a
                                href="/inscription"
                                className="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                            >
                                Créer un compte
                            </a>
                        </p>
                    </footer>
                </section>
            </div>
        </main>
    );
}