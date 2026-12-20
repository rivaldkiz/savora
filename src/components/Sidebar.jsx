import { useEffect } from "react";
import { NavLink } from "react-router";
import Avatar from "./Avatar";

/**
 * Sidebar
 * Barre latérale : fixe à partir de lg, tiroir ouvert par le bouton de l'en-tête en dessous.
 * Props :
 *  - nom : nom de l'utilisateur connecté
 *  - liens : [{ chemin, icone, texte, fin }]
 *  - accueil : adresse du logo
 *  - espace : { nom, role } de l'entreprise active (null dans l'espace client)
 *  - ouvert / onFermer : état et fermeture du tiroir (mobile)
 *  - onDeconnexion : fonction appelée au clic sur « Se déconnecter »
 */

const classeLienBase =
    "relative flex items-center gap-sm px-md py-sm rounded-md font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary";

// Contenu commun à la version fixe et au tiroir
function Contenu({ nom, liens, accueil, espace, photo, onDeconnexion, onNavigation }) {
    return (
        <>
            <div className="flex flex-col gap-xl">
                <div className="flex flex-col gap-md">
                    {/* Logo : SAV (700) + ora (500) */}
                    <NavLink
                        to={accueil}
                        onClick={onNavigation}
                        aria-label="SAVora, accueil"
                        className="px-lg font-display text-headline-md text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-sm"
                    >
                        <span className="font-bold">SAV</span>
                        <span className="font-medium">ora</span>
                    </NavLink>

                    {espace && (
                        <div className="mx-sm px-md py-sm rounded-md bg-on-primary/10 flex items-center gap-sm">
                            {espace.logo && (
                                <img src={espace.logo} alt="" className="w-9 h-9 rounded object-cover bg-white/90 shrink-0" />
                            )}
                            <div className="flex flex-col min-w-0">
                                {/* <span className="font-label text-label-md text-on-primary truncate">{espace.nom}</span> */}
                                <Avatar nom={nom} photo={photo} classe="w-8 h-8 text-label-sm" fond="bg-secondary text-on-secondary" />
                                <span className="font-label text-label-md text-on-primary truncate">{nom}</span>
                                <span className="font-body text-label-sm text-on-primary/80">{espace.role}</span>
                            </div>
                        </div>
                    )}
                </div>

                <nav aria-label="Navigation latérale" className="flex flex-col gap-xs px-sm">
                    {liens.map((lien) => (
                        <NavLink
                            key={lien.chemin}
                            to={lien.chemin}
                            end={lien.fin}
                            onClick={onNavigation}
                            className={({ isActive }) =>
                                `${classeLienBase} ${isActive
                                    ? "bg-on-primary/10 text-on-primary"
                                    : "text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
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

            <div className="px-lg pt-md border-t border-on-primary/15 flex flex-col gap-sm">
                <span className="font-label text-label-md text-on-primary truncate">{nom}</span>
                <button
                    type="button"
                    onClick={() => {
                        onNavigation?.();
                        onDeconnexion();
                    }}
                    className="inline-flex items-center gap-sm w-fit text-on-primary/80 hover:text-on-primary font-body text-body-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-sm"
                >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        logout
                    </span>
                    <span>Se déconnecter</span>
                </button>
            </div>
        </>
    );
}

export default function Sidebar({ ouvert = false, onFermer, ...props }) {
    // La touche Échap ferme le tiroir
    useEffect(() => {
        if (!ouvert) return;
        const surTouche = (e) => {
            if (e.key === "Escape") onFermer?.();
        };
        document.addEventListener("keydown", surTouche);
        return () => document.removeEventListener("keydown", surTouche);
    }, [ouvert, onFermer]);

    return (
        <>
            {/* Version fixe (grands écrans) */}
            <aside
                aria-label="Menu principal"
                className="hidden lg:flex lg:flex-col lg:w-[224px] lg:shrink-0 min-h-screen bg-primary text-on-primary py-lg justify-between"
            >
                <Contenu {...props} />
            </aside>

            {/* Tiroir (mobile et tablette) */}
            {ouvert && (
                <div className="lg:hidden fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="Menu principal">
                    <aside className="w-[260px] max-w-[85vw] h-full overflow-y-auto bg-primary text-on-primary py-lg flex flex-col justify-between">
                        <Contenu {...props} onNavigation={onFermer} />
                    </aside>
                    <button type="button" aria-label="Fermer le menu" onClick={onFermer} className="flex-1 bg-black/40" />
                </div>
            )}
        </>
    );
}