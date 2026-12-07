/**
 * Champ
 * Enveloppe d'un champ de formulaire : label, contenu (input), message d'erreur.
 * Props : id, label, erreur (texte ou vide), children
 */

// Classes communes à tous les inputs texte
export const classeInput =
    "w-full px-md py-sm rounded border bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline transition-colors duration-state-change ease-state-change focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:bg-surface-container-low disabled:text-on-surface-variant disabled:cursor-not-allowed";

export default function Champ({ id, label, erreur, children }) {
    return (
        <div className="flex flex-col gap-xs">
            <label htmlFor={id} className="font-label text-label-md text-on-surface">
                {label}
            </label>

            {children}

            {erreur && (
                <span id={`${id}-error`} role="alert" className="font-body text-body-sm text-error-text">
                    {erreur}
                </span>
            )}
        </div>
    );
}