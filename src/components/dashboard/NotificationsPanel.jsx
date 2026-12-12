import { Link } from "react-router";
import { tonsNotification } from "../../lib/constantes";

/**
 * NotificationsPanel
 * Colonne de notifications du dashboard.
 * Props : notifications (liste), onToutLu (fonction), onOuvrir (fonction appelée avec la notification)
 */
export default function NotificationsPanel({ notifications, onToutLu, onOuvrir }) {
    return (
        <aside aria-labelledby="notifications-title" className="flex flex-col gap-md">
            <div className="flex items-center justify-between gap-sm">
                <h2 id="notifications-title" className="font-headline text-headline-md text-primary">
                    Notifications
                </h2>
                <button
                    type="button"
                    onClick={onToutLu}
                    className="font-label text-label-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                    Tout marquer comme lu
                </button>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                {notifications.length === 0 && (
                    <p className="p-md font-body text-body-md text-on-surface-variant">Aucune notification.</p>
                )}

                {notifications.map((n) => (
                    <button
                        key={n.id}
                        type="button"
                        onClick={() => onOuvrir?.(n)}
                        className={`w-full text-left p-md flex flex-col gap-xs hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${n.lue ? "" : "bg-secondary/[0.08]"
                            }`}
                    >
                        <div className="flex items-start justify-between gap-sm">
                            <div className="flex items-center gap-sm min-w-0">
                                <span
                                    className={`w-2 h-2 rounded-full shrink-0 ${n.lue ? "" : "bg-secondary"}`}
                                    aria-hidden="true"
                                />
                                <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${tonsNotification[n.ton]}`}>
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                        {n.icone}
                                    </span>
                                </span>
                                <span className="font-title text-label-lg font-semibold text-on-surface truncate">{n.titre}</span>
                            </div>
                            <span className="font-body text-label-sm text-on-surface-variant tabular-nums shrink-0">{n.temps}</span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant pl-6 text-pretty">{n.message}</p>
                    </button>
                ))}

                <div className="px-md py-sm bg-surface-container-lowest text-center">
                    <Link to="/notifications" className="font-label text-label-md text-primary hover:underline">
                        Voir tout
                    </Link>
                </div>
            </div>
        </aside>
    );
}