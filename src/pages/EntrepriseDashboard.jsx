import { Link, useOutletContext, useParams } from "react-router";
import StatCard from "../components/dashboard/StatCard";
import ActiviteEquipe from "../components/entreprise/ActiviteEquipe";
import ActiviteRecente from "../components/entreprise/ActiviteRecente";
import BandeauAbonnement from "../components/entreprise/BandeauAbonnement";
import InterventionsProches from "../components/entreprise/InterventionsProches";
import TicketsPrioritaires from "../components/entreprise/TicketsPrioritaires";
import useApi from "../hooks/useApi";
import { libellesRole } from "../lib/constantes";

const pluriel = (n, mot) => (n > 1 ? `${mot}s` : mot);

/**
 * EntrepriseDashboard
 * Tableau de bord de l'espace entreprise, adapté au rôle (administrateur, agent SAV, technicien).
 */
export default function EntrepriseDashboard() {
    const { entrepriseId } = useParams();
    const { utilisateur, membreActif } = useOutletContext();
    const base = `/entreprise/${entrepriseId}`;

    const tableau = useApi(`${base.replace("/entreprise", "/api/v1/entreprises")}/tableau-de-bord`);
    const membres = useApi(`/api/v1/entreprises/${entrepriseId}/membres`); // refusé aux techniciens : ignoré

    const admin = membreActif.role === "ADMIN_ENTREPRISE";
    const technicien = membreActif.role === "TECHNICIEN";
    const prenom = utilisateur.nom.split(" ")[0];

    if (tableau.chargement && !tableau.data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (tableau.erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-error-text">{tableau.erreur}</p>
            </main>
        );
    }

    const { indicateurs: i, tickets, interventions, equipe, abonnement, activite } = tableau.data;
    const listeMembres = membres.data ? membres.data.membres : [];
    const delai = i.delai_moyen_heures === null ? "—" : `${String(i.delai_moyen_heures).replace(".", ",")} h`;
    const enRetard = i.interventions_en_retard;

    // Cartes d'indicateurs
    const cartes = technicien
        ? [
            { chemin: `${base}/tickets`, icone: "confirmation_number", valeur: i.en_cours, libelle: "Mes tickets en cours" },
            {
                chemin: `${base}/interventions`,
                icone: "build",
                valeur: i.interventions_a_venir,
                libelle: "Interventions à venir",
                note: enRetard > 0 ? `dont ${enRetard} en retard` : undefined,
            },
            {
                chemin: `${base}/interventions`,
                icone: "task_alt",
                valeur: i.interventions_terminees_30j,
                libelle: "Interventions terminées (30 jours)",
            },
        ]
        : [
            { chemin: `${base}/tickets`, icone: "inbox", valeur: i.a_traiter, libelle: "Tickets à traiter" },
            { chemin: `${base}/tickets`, icone: "pending_actions", valeur: i.en_cours, libelle: "Tickets en cours" },
            { chemin: `${base}/tickets`, icone: "check_circle", valeur: i.resolus_30j, libelle: "Résolus (30 jours)" },
            { chemin: `${base}/tickets`, icone: "add_circle", valeur: i.crees_30j, libelle: "Créés (30 jours)" },
            { chemin: `${base}/tickets`, icone: "timer", valeur: delai, libelle: "Délai moyen de résolution" },
            {
                chemin: `${base}/interventions`,
                icone: "build",
                valeur: i.interventions_a_venir,
                libelle: "Interventions à venir",
                note: enRetard > 0 ? `dont ${enRetard} en retard` : undefined,
            },
        ];

    // Alertes
    const alertes = [];
    if (!technicien && i.anciens_ouverts > 0) {
        alertes.push({
            icone: "schedule",
            texte: `${i.anciens_ouverts} ${pluriel(i.anciens_ouverts, "ticket")} ouvert${i.anciens_ouverts > 1 ? "s" : ""} depuis plus de 48 h sans prise en charge`,
            chemin: `${base}/tickets`,
        });
    }
    if (enRetard > 0) {
        alertes.push({
            icone: "event_busy",
            texte: `${enRetard} ${pluriel(enRetard, "intervention")} ${pluriel(enRetard, "planifiée")} en retard`,
            chemin: `${base}/interventions`,
        });
    }
    if (admin && abonnement) {
        if (abonnement.en_attente > 0) {
            alertes.push({ icone: "payments", texte: "Un paiement d'abonnement est en attente", chemin: `${base}/abonnement` });
        }
        if (abonnement.prix > 0 && abonnement.jours_restants <= 15) {
            alertes.push({
                icone: "workspace_premium",
                texte: `Votre abonnement expire dans ${abonnement.jours_restants} ${pluriel(abonnement.jours_restants, "jour")}`,
                chemin: `${base}/abonnement`,
            });
        }
        if (abonnement.max_utilisateurs !== null && abonnement.membres_actifs >= abonnement.max_utilisateurs) {
            alertes.push({
                icone: "group",
                texte: "Limite de membres atteinte : passez à un plan supérieur pour agrandir l'équipe",
                chemin: `${base}/abonnement`,
            });
        }
    }

    // Raccourcis
    const raccourcis = technicien
        ? [
            { chemin: `${base}/tickets`, icone: "confirmation_number", texte: "Mes tickets" },
            { chemin: `${base}/interventions`, icone: "build", texte: "Mes interventions" },
        ]
        : [
            { chemin: `${base}/tickets`, icone: "confirmation_number", texte: "Voir les tickets" },
            { chemin: `${base}/interventions`, icone: "build", texte: "Voir les interventions" },
            ...(admin
                ? [
                    { chemin: `${base}/ventes/nouvelle`, icone: "point_of_sale", texte: "Enregistrer une vente" },
                    { chemin: `${base}/produits`, icone: "inventory_2", texte: "Ajouter un produit" },
                    { chemin: `${base}/membres`, icone: "person_add", texte: "Ajouter un membre" },
                    { chemin: `${base}/abonnement`, icone: "workspace_premium", texte: "Gérer l'abonnement" },
                ]
                : []),
        ];

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-xl items-start">
            {/* Colonne principale */}
            <div className="flex flex-col gap-xl min-w-0">
                <section aria-labelledby="titre-entreprise" className="flex flex-col gap-xs">
                    <h1 id="titre-entreprise" className="font-headline text-display-lg-mobile sm:text-display-lg text-primary">
                        Bonjour, {prenom}
                    </h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        {membreActif.entreprise_nom} · {libellesRole[membreActif.role] || membreActif.role}
                    </p>
                </section>

                {admin && <BandeauAbonnement entrepriseId={entrepriseId} abonnement={abonnement} />}

                <section
                    aria-label="Indicateurs"
                    className={`grid grid-cols-1 sm:grid-cols-2 ${technicien ? "xl:grid-cols-3" : "xl:grid-cols-3"} gap-lg items-stretch`}
                >
                    {cartes.map((carte) => (
                        <StatCard key={carte.libelle} {...carte} />
                    ))}
                </section>

                <TicketsPrioritaires
                    entrepriseId={entrepriseId}
                    titre={technicien ? "Mes tickets en cours" : "Tickets à traiter"}
                    tickets={tickets}
                    membres={listeMembres}
                    peutAffecter={!technicien}
                    onAffecte={tableau.recharger}
                    vide={technicien ? "Aucun ticket en cours." : "Aucun ticket en attente de prise en charge."}
                />

                <InterventionsProches entrepriseId={entrepriseId} interventions={interventions} />

                {!technicien && <ActiviteEquipe equipe={equipe} />}
            </div>

            {/* Colonne de droite */}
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
                        {raccourcis.map((r) => (
                            <li key={r.chemin + r.texte}>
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

                {admin && <ActiviteRecente activite={activite} />}
            </aside>
        </main>
    );
}