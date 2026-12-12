import { Link } from "react-router";

/**
 * BienCard
 * Carte d'un bien du client avec sa garantie.
 * Props : bien { id, nom, reference, description, garantie }, onDeclarer (fonction)
 */

const couleurPastille = {
    success: "bg-success",
    warning: "bg-warning",
    error: "bg-error",
};

export default function BienCard({ bien, onDeclarer }) {
    const { garantie } = bien;

    return (
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col justify-between gap-md h-full">
            <div className="flex flex-col gap-md">
                <div className="flex flex-col gap-xs">
                    <h3 className="font-headline text-headline-sm text-primary">
                        <Link
                            to={`/mes-biens/${bien.id}`}
                            className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                        >
                            {bien.nom}
                        </Link>
                    </h3>
                    {bien.reference && (
                        <span className="font-label text-label-sm text-on-surface-variant">Réf. {bien.reference}</span>
                    )}
                    <p className="font-body text-body-sm text-on-surface-variant text-pretty">{bien.description}</p>
                </div>

                <div className="border-t border-outline-variant" />

                {/* Bloc garantie */}
                <div className="bg-surface rounded-md p-md flex flex-col gap-sm">
                    <div className="flex flex-col gap-xs">
                        <span className="font-label text-label-md text-on-surface">{garantie.type}</span>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{garantie.periode}</span>
                    </div>

                    <div
                        className="w-full h-1.5 rounded-full bg-outline-variant overflow-hidden"
                        role="progressbar"
                        aria-valuenow={garantie.progression}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Progression de la garantie"
                    >
                        <div className="h-full rounded-full bg-secondary" style={{ width: `${garantie.progression}%` }} />
                    </div>

                    <div className="flex items-center gap-sm font-label text-label-sm text-on-surface">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${couleurPastille[garantie.etat]}`} aria-hidden="true" />
                        <span>{garantie.texte}</span>
                    </div>

                    <div className="flex flex-col gap-xs pt-xs">
                        {garantie.couverture && (
                            <span className="font-body text-body-sm text-on-surface-variant">{garantie.couverture}</span>
                        )}
                        <Link to={`/mes-biens/${bien.id}`} className="font-label text-label-sm text-primary hover:underline w-fit">
                            Conditions et exclusions
                        </Link>
                    </div>
                </div>
            </div>

            <div className="pt-xs">
                <button
                    type="button"
                    onClick={() => onDeclarer?.(bien)}
                    className="inline-flex items-center justify-center px-md py-sm rounded-md border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                    Déclarer un problème
                </button>
            </div>
        </article>
    );
}