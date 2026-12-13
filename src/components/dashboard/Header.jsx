import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import useClickOutside from "../../hooks/useClickOutside";
import { libellesRole } from "../../lib/constantes";
import { initiales } from "../../lib/format";

/**
 * Header
 * En-tête : sélecteur d'espace, cloche de notifications, menu profil.
 * Props : utilisateur, memberships, entrepriseId (null = espace client), nbNonLues, onDeconnexion
 */
export default function Header({ utilisateur, memberships = [], entrepriseId, nbNonLues, onDeconnexion }) {
    const navigate = useNavigate();

    // L'espace client + une entrée par entreprise dont l'utilisateur est membre
    const espaces = [
        { cle: "client", nom: "Mon espace client", initiales: initiales(utilisateur.nom), chemin: "/dashboard", entrepriseId: null },
        ...memberships.map((m) => ({
            cle: `entreprise-${m.entreprise_id}`,
            nom: `${m.entreprise_nom} · ${libellesRole[m.role] || m.role}`,
            initiales: initiales(m.entreprise_nom),
            chemin: `/entreprise/${m.entreprise_id}`,
            entrepriseId: m.entreprise_id,
        })),
    ];
    const espaceActif = espaces.find((e) => e.entrepriseId === entrepriseId) || espaces[0];

    const [menuEspaceOuvert, setMenuEspaceOuvert] = useState(false);
    const [menuProfilOuvert, setMenuProfilOuvert] = useState(false);

    const refEspace = useRef(null);
    const refProfil = useRef(null);
    useClickOutside(refEspace, () => setMenuEspaceOuvert(false));
    useClickOutside(refProfil, () => setMenuProfilOuvert(false));

    return (
        <header className="sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant px-md sm:px-xl h-16 flex items-center justify-between gap-md">
            {/* Sélecteur d'espace */}
            <div className="relative" ref={refEspace}>
                <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={menuEspaceOuvert}
                    onClick={() => setMenuEspaceOuvert(!menuEspaceOuvert)}
                    className="inline-flex items-center gap-sm px-md py-sm rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                    <span className="w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
                    <span className="truncate max-w-[200px]">{espaceActif.nom}</span>
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
                        expand_more
                    </span>
                </button>

                {menuEspaceOuvert && (
                    <div
                        role="listbox"
                        aria-label="Changer d'espace"
                        className="absolute left-0 mt-xs w-80 max-w-[90vw] rounded-lg bg-surface-container-lowest border border-outline-variant shadow-md p-xs z-30 flex flex-col gap-xs"
                    >
                        {espaces.map((espace) => {
                            const actif = espace.cle === espaceActif.cle;
                            return (
                                <button
                                    key={espace.cle}
                                    type="button"
                                    role="option"
                                    aria-selected={actif}
                                    onClick={() => {
                                        setMenuEspaceOuvert(false);
                                        navigate(espace.chemin);
                                    }}
                                    className={`w-full flex items-center justify-between px-sm py-sm rounded font-label text-label-md text-left ${actif ? "bg-secondary/15 text-primary" : "text-on-surface hover:bg-surface-container-low"
                                        }`}
                                >
                                    <span className="flex items-center gap-sm min-w-0">
                                        <span
                                            className={`inline-flex items-center justify-center w-7 h-7 rounded font-label text-label-sm shrink-0 ${actif ? "bg-primary text-on-primary" : "bg-secondary/20 text-primary font-semibold"
                                                }`}
                                            aria-hidden="true"
                                        >
                                            {espace.initiales}
                                        </span>
                                        <span className="truncate">{espace.nom}</span>
                                    </span>
                                    {actif && (
                                        <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                                            check
                                        </span>
                                    )}
                                </button>
                            );
                        })}

                        <div className="my-xs border-t border-outline-variant" role="separator" />

                        <Link
                            to="/inscription-entreprise"
                            onClick={() => setMenuEspaceOuvert(false)}
                            className="w-full flex items-center gap-sm px-sm py-sm rounded text-primary hover:bg-surface-container-low font-label text-label-md"
                        >
                            + Enregistrer mon entreprise
                        </Link>
                    </div>
                )}
            </div>

            {/* Droite : cloche + profil */}
            <div className="flex items-center gap-md">
                <Link
                    to="/notifications"
                    aria-label={nbNonLues > 0 ? `Notifications (${nbNonLues} non lues)` : "Notifications"}
                    className="relative inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        notifications
                    </span>
                    {nbNonLues > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm font-semibold inline-flex items-center justify-center tabular-nums ring-2 ring-surface-container-lowest">
                            {nbNonLues}
                        </span>
                    )}
                </Link>

                <div className="relative" ref={refProfil}>
                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={menuProfilOuvert}
                        onClick={() => setMenuProfilOuvert(!menuProfilOuvert)}
                        className="inline-flex items-center gap-sm px-xs py-xs rounded-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <span
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-on-primary font-label text-label-md shrink-0"
                            aria-hidden="true"
                        >
                            {initiales(utilisateur.nom)}
                        </span>
                        <span className="hidden sm:inline font-label text-label-md text-on-surface">{utilisateur.nom}</span>
                        <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
                            expand_more
                        </span>
                    </button>

                    {menuProfilOuvert && (
                        <div
                            role="menu"
                            aria-label="Menu utilisateur"
                            className="absolute right-0 mt-xs w-52 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-md p-xs z-30 flex flex-col gap-xs"
                        >
                            <Link
                                to="/notifications"
                                role="menuitem"
                                onClick={() => setMenuProfilOuvert(false)}
                                className="flex items-center gap-sm px-sm py-sm rounded text-on-surface hover:bg-surface-container-low font-label text-label-md"
                            >
                                Mes notifications
                            </Link>
                            <div className="my-xs border-t border-outline-variant" role="separator" />
                            <button
                                type="button"
                                role="menuitem"
                                onClick={onDeconnexion}
                                className="flex items-center gap-sm px-sm py-sm rounded text-error-text hover:bg-error-container/50 font-label text-label-md text-left"
                            >
                                Se déconnecter
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}