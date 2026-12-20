import { Link } from "react-router";
import ProgressionTicket from "./ProgressionTicket";
import Avatar from "../Avatar";

/**
 * TicketCard
 * Carte d'un ticket (liste et dashboard).
 * Props : ticket { id, reference, categorie, temps, titre, bien, etape, agent, intervention, action, note }
 */
export default function TicketCard({ ticket }) {
    return (
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between gap-md">
                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {ticket.reference} · {ticket.categorie}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{ticket.temps}</span>
            </div>

            <div className="flex flex-col gap-xs">
                <h3 className="font-headline text-headline-sm text-primary">
                    <Link
                        to={`/mes-tickets/${ticket.id}`}
                        className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                    >
                        {ticket.titre}
                    </Link>
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">{ticket.bien}</p>
            </div>

            <ProgressionTicket etape={ticket.etape} />

            <div className="flex flex-wrap items-center justify-between gap-lg pt-sm border-t border-outline-variant">
                <div className="flex flex-wrap items-center gap-lg">
                    {ticket.agent ? (
                        <div className="flex items-center gap-sm">
                            <span
                                className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary/20 text-primary font-label text-label-sm font-semibold shrink-0"
                                aria-hidden="true"
                            >
                                {ticket.agent_photo ? <Avatar nom={ticket.agent.nom} photo={ticket.agent_photo} classe="w-7 h-7 text-label-sm" fond="bg-secondary/20 text-primary" /> : ticket.agent.initiales}
                            </span>
                            {/* <div className="flex items-center gap-sm min-w-0">
                                <Avatar nom={nom} photo={photo} classe="w-8 h-8 text-label-sm" fond="bg-secondary text-on-secondary" />
                                <span className="font-label text-label-md text-on-primary truncate">{nom}</span>
                            </div> */}
                            <span className="font-body text-body-sm text-on-surface">Pris en charge par {ticket.agent.nom}</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-sm text-on-surface-variant">
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                schedule
                            </span>
                            <span className="font-body text-body-sm">En attente de prise en charge</span>
                        </div>
                    )}

                    {ticket.intervention && (
                        <div className="flex items-center gap-sm text-on-surface">
                            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                                calendar_today
                            </span>
                            <span className="font-body text-body-sm tabular-nums">{ticket.intervention}</span>
                        </div>
                    )}
                </div>

                {ticket.action && (
                    <Link to={ticket.action.chemin} className="font-label text-label-md text-primary hover:underline shrink-0">
                        {ticket.action.texte}
                    </Link>
                )}
            </div>

            <p className="font-body text-body-sm text-on-surface-variant">{ticket.note}</p>
        </article>
    );
}