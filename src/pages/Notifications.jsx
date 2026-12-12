import { useState } from "react";
import { useOutletContext } from "react-router";
import { tonsNotification } from "../lib/constantes";

/**
 * Notifications
 * Liste complète des notifications, avec onglets Toutes / Non lues.
 * Un clic marque la notification comme lue et ouvre son lien s'il existe.
 */
export default function Notifications() {
    const { notifications, toutMarquerLu, ouvrirNotification } = useOutletContext();
    const [ongletActif, setOngletActif] = useState("toutes");

    const nonLues = notifications.filter((n) => !n.lue);
    const onglets = [
        { id: "toutes", libelle: "Toutes", nombre: notifications.length },
        { id: "non-lues", libelle: "Non lues", nombre: nonLues.length },
    ];
    const affichees = ongletActif === "non-lues" ? nonLues : notifications;

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-wrap items-center justify-between gap-md">
                <div className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Notifications</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        Les événements importants sur vos tickets, vos biens et vos garanties.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={toutMarquerLu}
                    disabled={nonLues.length === 0}
                    className="shrink-0 inline-flex items-center justify-center px-md py-sm rounded-md border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Tout marquer comme lu
                </button>
            </div>

            {/* Onglets */}
            <div role="tablist" aria-label="Filtrer les notifications" className="flex flex-wrap gap-sm border-b border-outline-variant">
                {onglets.map((onglet) => {
                    const actif = onglet.id === ongletActif;
                    return (
                        <button
                            key={onglet.id}
                            type="button"
                            role="tab"
                            aria-selected={actif}
                            onClick={() => setOngletActif(onglet.id)}
                            className={`px-md py-sm font-label text-label-lg border-b-2 -mb-px transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${actif ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            {onglet.libelle} <span className="font-body text-body-sm tabular-nums">({onglet.nombre})</span>
                        </button>
                    );
                })}
            </div>

            {affichees.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">
                    {ongletActif === "non-lues" ? "Vous avez tout lu. 🎉" : "Aucune notification pour le moment."}
                </p>
            )}

            {affichees.length > 0 && (
                <div className="w-full max-w-[860px] bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                    {affichees.map((n) => (
                        <button
                            key={n.id}
                            type="button"
                            onClick={() => ouvrirNotification(n)}
                            className={`w-full text-left p-md flex items-start gap-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${n.lue ? "" : "bg-secondary/[0.08]"
                                }`}
                        >
                            <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${tonsNotification[n.ton]}`}>
                                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                    {n.icone}
                                </span>
                            </span>

                            <span className="flex-1 min-w-0 flex flex-col gap-xs">
                                <span className="flex items-start justify-between gap-sm">
                                    <span className="font-title text-label-lg font-semibold text-on-surface">{n.titre}</span>
                                    <span className="font-body text-label-sm text-on-surface-variant tabular-nums shrink-0">{n.temps}</span>
                                </span>
                                <span className="font-body text-body-sm text-on-surface-variant text-pretty">{n.message}</span>
                            </span>

                            <span className="flex items-center gap-sm shrink-0 self-center">
                                {!n.lue && <span className="w-2 h-2 rounded-full bg-secondary" aria-label="Non lue" />}
                                {n.lien && (
                                    <span className="material-symbols-outlined text-[20px] text-on-surface-variant" aria-hidden="true">
                                        chevron_right
                                    </span>
                                )}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </main>
    );
}