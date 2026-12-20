import { Link, useOutletContext } from "react-router";
import StatCard from "../components/dashboard/StatCard";
import useApi from "../hooks/useApi";
import { dateCourte, montantFcfa } from "../lib/format";

const pluriel = (n, mot) => (n > 1 ? `${mot}s` : mot);

/**
 * AdminDashboard
 * Tableau de bord de l'administrateur général : indicateurs globaux de la plateforme.
 */
export default function AdminDashboard() {
    const { utilisateur } = useOutletContext();
    const { data, chargement, erreur } = useApi("/api/v1/admin/tableau-de-bord");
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

    const { indicateurs: i, repartition_plans: plans, dernieres_entreprises: dernieres } = data;
    const maxAbonnes = Math.max(1, ...plans.map((p) => p.abonnes));

    const cartes = [
        {
            chemin: "/admin/entreprises",
            icone: "business",
            valeur: i.entreprises_actives,
            libelle: "Entreprises actives",
            note: i.entreprises_suspendues > 0 ? `${i.entreprises_suspendues} suspendue${i.entreprises_suspendues > 1 ? "s" : ""}` : undefined,
        },
        { chemin: "/admin/utilisateurs", icone: "group", valeur: i.utilisateurs, libelle: "Utilisateurs actifs" },
        { chemin: "/admin/utilisateurs", icone: "person_add", valeur: i.inscriptions_30j, libelle: "Inscriptions (30 jours)" },
        { chemin: "/admin/audit", icone: "confirmation_number", valeur: i.tickets, libelle: "Tickets (dont " + i.tickets_ouverts + " ouverts)" },
        { chemin: "/admin/audit", icone: "devices", valeur: i.biens, libelle: "Biens clients enregistrés" },
        { chemin: "/admin/paiements", icone: "payments", valeur: montantFcfa(i.paiements_30j), libelle: "Paiements réussis (30 j, simulés)" },
    ];

    const alertes = [];
    if (i.paiements_echoues_7j > 0)
        alertes.push({ icone: "payments", texte: `${i.paiements_echoues_7j} ${pluriel(i.paiements_echoues_7j, "paiement")} échoué${i.paiements_echoues_7j > 1 ? "s" : ""} cette semaine`, chemin: "/admin/paiements" });
    if (i.abonnements_expirant_7j > 0)
        alertes.push({ icone: "event_busy", texte: `${i.abonnements_expirant_7j} ${pluriel(i.abonnements_expirant_7j, "abonnement")} payant${i.abonnements_expirant_7j > 1 ? "s" : ""} expire${i.abonnements_expirant_7j > 1 ? "nt" : ""} dans 7 jours`, chemin: "/admin/entreprises" });
    if (i.entreprises_sans_abonnement > 0)
        alertes.push({ icone: "warning", texte: `${i.entreprises_sans_abonnement} ${pluriel(i.entreprises_sans_abonnement, "entreprise")} active${i.entreprises_sans_abonnement > 1 ? "s" : ""} sans abonnement`, chemin: "/admin/entreprises" });
    if (i.entreprises_suspendues > 0)
        alertes.push({ icone: "block", texte: `${i.entreprises_suspendues} ${pluriel(i.entreprises_suspendues, "entreprise")} suspendue${i.entreprises_suspendues > 1 ? "s" : ""}`, chemin: "/admin/entreprises" });

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-xl items-start">
            <div className="flex flex-col gap-xl min-w-0">
                <section aria-labelledby="titre-admin" className="flex flex-col gap-xs">
                    <h1 id="titre-admin" className="font-headline text-display-lg-mobile sm:text-display-lg text-primary">
                        Bonjour, {prenom}
                    </h1>
                    <p className="font-body text-body-md text-on-surface-variant">Administration de la plateforme SAVora</p>
                </section>

                <section aria-label="Indicateurs" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-lg items-stretch animate-liste">
                    {cartes.map((c) => (
                        <StatCard key={c.libelle} {...c} />
                    ))}
                </section>

                <section className="flex flex-col gap-md">
                    <h2 className="font-headline text-headline-md text-primary">Abonnements par plan</h2>
                    <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        {plans.map((p) => (
                            <div key={p.code} className="flex flex-col gap-xs">
                                <div className="flex items-center justify-between gap-sm">
                                    <span className="font-label text-label-md text-on-surface">{p.nom}</span>
                                    <span className="font-label text-label-md text-on-surface tabular-nums">{p.abonnes}</span>
                                </div>
                                <div className="w-full h-2 rounded-full bg-outline-variant overflow-hidden" aria-hidden="true">
                                    <div className="h-full rounded-full bg-secondary" style={{ width: `${(p.abonnes / maxAbonnes) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="flex flex-col gap-md">
                    <div className="flex items-center justify-between gap-md">
                        <h2 className="font-headline text-headline-md text-primary">Dernières entreprises</h2>
                        <Link to="/admin/entreprises" className="font-label text-label-md text-primary hover:underline">
                            Voir tout
                        </Link>
                    </div>
                    {dernieres.length === 0 ? (
                        <p className="font-body text-body-md text-on-surface-variant">Aucune entreprise pour le moment.</p>
                    ) : (
                        <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                            {dernieres.map((e) => (
                                <li key={e.id} className="flex flex-wrap items-center justify-between gap-sm p-md">
                                    <div className="flex flex-col">
                                        <span className="font-label text-label-md text-on-surface">{e.nom}</span>
                                        <span className="font-body text-body-sm text-on-surface-variant">
                                            {e.ville || "—"} · inscrite le {dateCourte(e.created_at)}
                                        </span>
                                    </div>
                                    <span className="font-body text-body-sm text-on-surface-variant">{e.plan_nom || "Sans abonnement"}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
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
                                        <span className="material-symbols-outlined text-[20px] text-on-warning-container shrink-0" aria-hidden="true">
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
                            { chemin: "/admin/plans", icone: "workspace_premium", texte: "Gérer les plans" },
                            { chemin: "/admin/entreprises", icone: "business", texte: "Voir les entreprises" },
                            { chemin: "/admin/audit", icone: "history", texte: "Journal d'audit" },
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