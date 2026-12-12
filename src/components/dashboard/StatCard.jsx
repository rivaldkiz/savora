import { Link } from "react-router";

/**
 * StatCard
 * Carte d'indicateur cliquable.
 * Props : chemin, icone, valeur, libelle, note (optionnel)
 */
export default function StatCard({ chemin, icone, valeur, libelle, note }) {
    return (
        <Link
            to={chemin}
            className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col justify-start gap-md h-full hover:border-primary/40 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
            <div className="w-11 h-11 rounded-full bg-secondary/15 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {icone}
                </span>
            </div>
            <div className="flex flex-col gap-xs">
                <span className="font-headline text-headline-lg text-primary tabular-nums">{valeur}</span>
                <span className="font-body text-body-md text-on-surface-variant">{libelle}</span>
                {note && <span className="font-body text-body-sm text-on-warning-container text-pretty">{note}</span>}
            </div>
        </Link>
    );
}