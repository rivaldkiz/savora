import { Link, useNavigate, useOutletContext } from "react-router";
import StatCard from "../components/dashboard/StatCard";
import BienCard from "../components/dashboard/BienCard";
import TicketCard from "../components/dashboard/TicketCard";
import NotificationsPanel from "../components/dashboard/NotificationsPanel";
import useApi from "../hooks/useApi";
import { versCarteBien, versCarteTicket } from "../lib/adapters";

/**
 * DashboardAccueil
 * Accueil du client : indicateurs, biens, tickets en cours, notifications.
 */
export default function DashboardAccueil() {
    const { utilisateur, notifications, toutMarquerLu, ouvrirNotification } = useOutletContext();
    const navigate = useNavigate();
    const prenom = utilisateur.nom.split(" ")[0];

    const stats = useApi("/api/v1/client/stats");
    const biens = useApi("/api/v1/client/biens");
    const tickets = useApi("/api/v1/client/tickets");

    const s = stats.data;
    const cartesStats = s
        ? [
            { chemin: "/mes-biens", icone: "devices", valeur: s.biens, libelle: "Biens enregistrés" },
            {
                chemin: "/mes-biens",
                icone: "verified_user",
                valeur: s.garanties_actives,
                libelle: "Garanties actives",
                note:
                    s.garanties_bientot > 0
                        ? `dont ${s.garanties_bientot} expire${s.garanties_bientot > 1 ? "nt" : ""} dans moins de 30 jours`
                        : undefined,
            },
            { chemin: "/mes-tickets", icone: "confirmation_number", valeur: s.tickets_en_cours, libelle: "Tickets en cours" },
        ]
        : [];

    const listeBiens = biens.data ? biens.data.biens.map(versCarteBien).slice(0, 2) : [];

    // Les 2 tickets les plus récents qui ne sont pas clôturés
    const listeTickets = tickets.data
        ? tickets.data.tickets.filter((t) => t.statut !== "CLOTURE").slice(0, 2).map(versCarteTicket)
        : [];

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-xl items-start">
            <div className="flex flex-col gap-xl min-w-0">
                {/* Salutation */}
                <section aria-labelledby="greeting-title" className="flex flex-wrap items-center justify-between gap-md">
                    <div className="flex flex-col gap-xs">
                        <h1 id="greeting-title" className="font-headline text-display-lg-mobile sm:text-display-lg text-primary">
                            Bonjour, {prenom}
                        </h1>
                        <p className="font-body text-body-md text-on-surface-variant">
                            Suivez vos appareils, vos garanties et l'avancement de vos réclamations.
                        </p>
                    </div>

                    <Link
                        to="/mes-tickets/nouveau"
                        className="shrink-0 inline-flex items-center justify-center gap-sm px-lg py-sm rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                            add
                        </span>
                        <span>Nouveau ticket</span>
                    </Link>
                </section>

                {/* Indicateurs */}
                {stats.erreur && <p className="font-body text-body-sm text-error-text">{stats.erreur}</p>}
                <section aria-label="Indicateurs de votre compte" className="grid grid-cols-1 sm:grid-cols-3 gap-lg items-stretch animate-liste">
                    {cartesStats.map((carte) => (
                        <StatCard key={carte.libelle} {...carte} />
                    ))}
                </section>

                {/* Mes biens */}
                <section aria-labelledby="assets-title" className="flex flex-col gap-md">
                    <div className="flex items-center justify-between gap-md">
                        <h2 id="assets-title" className="font-headline text-headline-md text-primary">
                            Mes biens
                        </h2>
                        <Link to="/mes-biens" className="font-label text-label-md text-primary hover:underline">
                            Voir tout
                        </Link>
                    </div>

                    {biens.erreur && <p className="font-body text-body-sm text-error-text">{biens.erreur}</p>}
                    {!biens.chargement && !biens.erreur && listeBiens.length === 0 && (
                        <p className="font-body text-body-md text-on-surface-variant">
                            Aucun bien enregistré pour le moment. Vos achats apparaîtront ici dès qu'une entreprise les enregistre.
                        </p>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch animate-liste">
                        {listeBiens.map((bien) => (
                            <BienCard
                                key={bien.id}
                                bien={bien}
                                onDeclarer={(b) => navigate(`/mes-tickets/nouveau?bien=${b.id}`)}
                            />
                        ))}
                    </div>
                </section>

                {/* Mes tickets */}
                <section aria-labelledby="tickets-title" className="flex flex-col gap-md">
                    <div className="flex items-center justify-between gap-md">
                        <h2 id="tickets-title" className="font-headline text-headline-md text-primary">
                            Mes tickets
                        </h2>
                        <Link to="/mes-tickets" className="font-label text-label-md text-primary hover:underline">
                            Voir tout
                        </Link>
                    </div>

                    {tickets.erreur && <p className="font-body text-body-sm text-error-text">{tickets.erreur}</p>}
                    {!tickets.chargement && !tickets.erreur && listeTickets.length === 0 && (
                        <p className="font-body text-body-md text-on-surface-variant">Aucun ticket en cours.</p>
                    )}

                    <div className="flex flex-col gap-lg animate-liste">
                        {listeTickets.map((ticket) => (
                            <TicketCard key={ticket.id} ticket={ticket} />
                        ))}
                    </div>
                </section>
            </div>

            <NotificationsPanel
                notifications={notifications.slice(0, 5)}
                onToutLu={toutMarquerLu}
                onOuvrir={ouvrirNotification}
            />
        </main>
    );
}