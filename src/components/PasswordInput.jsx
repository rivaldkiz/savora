import { useState } from "react";
import { classeInput } from "./Champ";

/**
 * PasswordInput
 * Input mot de passe avec bouton « afficher / masquer ».
 * Props : id, name, valeur, onChange, placeholder, invalide, ariaDescribedby
 */
export default function PasswordInput({
    id,
    name,
    valeur,
    onChange,
    placeholder,
    invalide = false,
    ariaDescribedby,
    autoComplete = "new-password",
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative flex items-center">
            <input
                id={id}
                name={name}
                type={visible ? "text" : "password"}
                autoComplete={autoComplete}
                value={valeur}
                onChange={onChange}
                placeholder={placeholder}
                aria-invalid={invalide}
                aria-describedby={ariaDescribedby}
                className={`${classeInput} pl-md pr-2xl ${invalide ? "border-error" : "border-outline-variant"}`}
            />

            <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                aria-pressed={visible}
                className="absolute right-sm inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {visible ? "visibility_off" : "visibility"}
                </span>
            </button>
        </div>
    );
}