import { useState } from "react";
import { initiales } from "../lib/format";

/**
 * Avatar
 * Photo ronde, ou initiales si l'utilisateur n'a pas de photo.
 * Props : nom, photo, classe (taille et texte), fond (couleurs des initiales)
 */
export default function Avatar({ nom, photo, classe = "w-9 h-9 text-label-md", fond = "bg-primary text-on-primary" }) {
    const [casse, setCasse] = useState(false);

    if (photo && !casse) {
        return (
            <img
                src={photo}
                alt=""
                onError={() => setCasse(true)}
                className={`${classe} rounded-full object-cover shrink-0 bg-surface-container`}
            />
        );
    }
    return (
        <span
            className={`${classe} ${fond} inline-flex items-center justify-center rounded-full font-label font-semibold shrink-0`}
            aria-hidden="true"
        >
            {initiales(nom)}
        </span>
    );
}