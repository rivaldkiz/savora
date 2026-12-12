import { NavLink } from "react-router-dom";

/**
 * Sidebar
 * Barre latérale du dashboard client (visible à partir de lg).
 * Props :
 *  - nom : nom de l'utilisateur connecté
 *  - onDeconnexion : fonction appelée au clic sur « Se déconnecter »
 */

const liens = [
    { chemin: "/dashboard", icone: "home", texte: "Accueil" },
    { chemin: "/mes-biens", icone: "inventory_2", texte: "Mes biens" },
    { chemin: "/mes-tickets", icone: "confirmation_number", texte: "Mes tickets" },
    { chemin: "/notifications", icone: "notifications", texte: "Notifications" },
    // { chemin: "/profil", icone: "person", texte: "Profil" },
];

const classeLienBase =
    "relative flex items-center gap-sm px-md py-sm rounded-md font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary";

export default function Sidebar({ nom, onDeconnexion }) {
    return (
        <aside
            aria-label="Menu principal"
            className="hidden lg:flex lg:flex-col lg:w-[224px] lg:shrink-0 min-h-screen bg-primary text-on-primary py-lg justify-between"
        >
            <div className="flex flex-col gap-xl">
                {/* Logo : SAV (700) + ora (500) */}
                <NavLink
                    to="/accueil"
                    aria-label="SAVora, accueil"
                    className="px-lg font-display text-headline-md text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-sm"
                >
                    <span className="font-bold">SAV</span>
                    <span className="font-medium">ora</span>
                </NavLink>

                <nav aria-label="Navigation latérale" className="flex flex-col gap-xs px-sm">
                    {liens.map((lien) => (
                        <NavLink
                            key={lien.chemin}
                            to={lien.chemin}
                            className={({ isActive }) =>
                                `${classeLienBase} ${isActive
                                    ? "bg-on-primary/10 text-on-primary"
                                    : "text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {/* Barre d'accent sur le lien actif */}
                                    {isActive && (
                                        <span
                                            className="absolute left-0 top-xs bottom-xs w-1 rounded-full bg-secondary"
                                            aria-hidden="true"
                                        />
                                    )}
                                    <span
                                        className={`material-symbols-outlined text-[20px] ${isActive ? "text-secondary" : ""}`}
                                        style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                                        aria-hidden="true"
                                    >
                                        {lien.icone}
                                    </span>
                                    <span>{lien.texte}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Bas de barre : nom + déconnexion */}
            <div className="px-lg pt-md border-t border-on-primary/15 flex flex-col gap-sm">
                <span className="font-label text-label-md text-on-primary">{nom}</span>
                <button
                    type="button"
                    onClick={onDeconnexion}
                    className="inline-flex items-center gap-sm w-fit text-on-primary/80 hover:text-on-primary font-body text-body-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-sm"
                >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        logout
                    </span>
                    <span>Se déconnecter</span>
                </button>
            </div>
        </aside>
    );
}