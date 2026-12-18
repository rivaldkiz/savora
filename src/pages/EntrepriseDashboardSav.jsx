import { Link, useOutletContext, useParams } from "react-router";
import StatCard from "../components/dashboard/StatCard";
import ActiviteEquipe from "../components/entreprise/ActiviteEquipe";
import InterventionsProches from "../components/entreprise/InterventionsProches";
import ListeTicketsEntreprise from "../components/entreprise/ListeTicketsEntreprise";
import TicketsPrioritaires from "../components/entreprise/TicketsPrioritaires";
import useApi from "../hooks/useApi";
import { ilYa } from "../lib/format";

const pluriel = (n, mot) => (n > 1 ? `${mot}s` : mot);

/**
 * EntrepriseDashboardSav
 * Tableau de bord de l'agent SAV : file d'attente, réponses de clients, mes tickets, résolus à faire confirmer.
 */
export default function EntrepriseDashboardSav() {
    const { entrepriseId } = useParams();
    const { utilisateur, membreActif } = useOutletContext();
    const base = `/entreprise/${entrepriseId}`;
    const { data, chargement, erreur, recharger } = useApi(`/api/v1/entreprises/${entrepriseId}/tableau-de-bord/sav`);

    const prenom = utilisateur.nom.split(" ")[0];

    if (chargement && !data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
            </main>
        );
    }

    const { indicateurs: i, file, mes_tickets: mesTickets, reponses_clients: reponses, a_confirmer: aConfirmer, interventions, equipe } = data;

    const cartes = [
        { chemin: `${base}/tickets`, icone: "inbox", valeur: i.a_traiter, libelle: "À traiter" },
        { chemin: `${base}/tickets`, icone: "assignment_ind", valeur: i.mes_tickets, libelle: "Mes tickets en cours" },
        { chemin: `${base}/tickets`, icone: "hourglass_top", valeur: i.en_attente_client, libelle: "En attente du client" },
        { chemin: `${base}/tickets`, icone: "task_alt", valeur: i.a_confirmer, libelle: "Résolus à faire confirmer" },
        { chemin: `${base}/tickets`, icone: "priority_high", valeur: i.urgents, libelle: "Urgents ou prioritaires" },
        {
            chemin: `${base}/interventions`,
            icone: "build",
            valeur: i.interventions_a_venir,
            libelle: "Interventions à venir",
            note: i.interventions_en_retard > 0 ? `dont ${i.interventions_en_retard} en retard` : undefined,
        },
    ];

    const alertes = [];
    if (reponses.length > 0) {
        alertes.push({
            icone: "chat",
            texte: `${reponses.length} ${pluriel(reponses.length, "client")} ${pluriel(reponses.length, "attend")} une réponse`,
            chemin: `${base}/tickets`,
        });
    }
    if (i.anciens_ouverts > 0) {
        alertes.push({
            icone: "schedule",
            texte: `${i.anciens_ouverts} ${pluriel(i.anciens_ouverts, "ticket")} ouvert${i.anciens_ouverts > 1 ? "s" : ""} depuis plus de 48 h sans prise en charge`,
            chemin: `${base}/tickets`,
        });
    }
    if (i.urgents > 0) {
        alertes.push({
            icone: "priority_high",
            texte: `${i.urgents} ${pluriel(i.urgents, "ticket")} urgent${i.urgents > 1 ? "s" : ""} ou prioritaire${i.urgents > 1 ? "s" : ""} en cours`,
            chemin: `${base}/tickets`,
        });
    }
    if (i.interventions_en_retard > 0) {
        alertes.push({
            icone: "event_busy",
            texte: `${i.interventions_en_retard} ${pluriel(i.interventions_en_retard, "intervention")} ${pluriel(i.interventions_en_retard, "planifiée")} en retard`,
            chemin: `${base}/interventions`,
        });
    }

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-xl items-start">
            <div className="flex flex-col gap-xl min-w-0">
                <section aria-labelledby="titre-sav" className="flex flex-col gap-xs">
                    <h1 id="titre-sav" className="font-headline text-display-lg-mobile sm:text-display-lg text-primary">
                        Bonjour, {prenom}
                    </h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        {membreActif.entreprise_nom} · Service après-vente
                    </p>
                </section>

                <section aria-label="Indicateurs" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-lg items-stretch">
                    {cartes.map((carte) => (
                        <StatCard key={carte.libelle} {...carte} />
                    ))}
                </section>

                <TicketsPrioritaires
                    entrepriseId={entrepriseId}
                    titre="File d'attente"
                    tickets={file}
                    membres={equipe}
                    peutAffecter
                    onAffecte={recharger}
                    vide="Aucun ticket en attente de prise en charge."
                />

                <ListeTicketsEntreprise
                    entrepriseId={entrepriseId}
                    titre="Réponses des clients à traiter"
                    tickets={reponses}
                    vide="Aucun client n'attend de réponse."
                    details={(t) => `${t.client_nom} · a répondu ${ilYa(t.dernier_message)}`}
                />

                <ListeTicketsEntreprise
                    entrepriseId={entrepriseId}
                    titre="Mes tickets en cours"
                    tickets={mesTickets}
                    vide="Aucun ticket ne vous est affecté pour le moment."
                    details={(t) => `${t.client_nom}${t.bien_nom ? ` · ${t.bien_nom}` : ""} · mis à jour ${ilYa(t.updated_at)}`}
                />

                <ListeTicketsEntreprise
                    entrepriseId={entrepriseId}
                    titre="Résolus à faire confirmer"
                    tickets={aConfirmer}
                    vide="Aucun ticket n'attend la confirmation du client."
                    details={(t) =>
                        `${t.client_nom} · ${t.jours > 0 ? `résolu depuis ${t.jours} jour${t.jours > 1 ? "s" : ""}` : "résolu aujourd'hui"}`
                    }
                />

                <InterventionsProches entrepriseId={entrepriseId} interventions={interventions} />

                <ActiviteEquipe equipe={equipe} />
            </div>

            <aside className="flex flex-col gap-xl">
                <section aria-labelledby="titre-alertes" className="flex flex-col gap-md">
                    <h2 id="titre-alertes" className="font-headline text-headline-md text-primary">
                        Alertes
                    </h2>
                    {alertes.length === 0 ? (
                        <p className="font-body text-body-md text-on-surface-variant">Tout est en ordre.</p>
                    ) : (
                        <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                            {alertes.map((a) => (
                                <li key={a.texte}>
                                    <Link
                                        to={a.chemin}
                                        className="flex items-start gap-sm p-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                                    >
                                        <span
                                            className="material-symbols-outlined text-[20px] text-on-warning-container shrink-0"
                                            aria-hidden="true"
                                        >
                                            {a.icone}
                                        </span>
                                        <span className="font-body text-body-sm text-on-surface">{a.texte}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section aria-labelledby="titre-raccourcis" className="flex flex-col gap-md">
                    <h2 id="titre-raccourcis" className="font-headline text-headline-md text-primary">
                        Raccourcis
                    </h2>
                    <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                        {[
                            { chemin: `${base}/tickets`, icone: "confirmation_number", texte: "Voir tous les tickets" },
                            { chemin: `${base}/interventions`, icone: "build", texte: "Voir les interventions" },
                        ].map((r) => (
                            <li key={r.chemin}>
                                <Link
                                    to={r.chemin}
                                    className="flex items-center gap-sm p-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                                >
                                    <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                                        {r.icone}
                                    </span>
                                    <span className="font-label text-label-md text-on-surface">{r.texte}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </aside>
        </main>
    );
}