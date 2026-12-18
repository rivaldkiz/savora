import { Link, useOutletContext, useParams } from "react-router";
import StatCard from "../components/dashboard/StatCard";
import AgendaTechnicien from "../components/entreprise/AgendaTechnicien";
import ListeTicketsEntreprise from "../components/entreprise/ListeTicketsEntreprise";
import useApi from "../hooks/useApi";
import { ilYa } from "../lib/format";

const pluriel = (n, mot) => (n > 1 ? `${mot}s` : mot);

/**
 * EntrepriseDashboardTechnicien
 * Tableau de bord du technicien : sa journée, ses retards, ses prochains jours et ses tickets.
 */
export default function EntrepriseDashboardTechnicien() {
    const { entrepriseId } = useParams();
    const { utilisateur, membreActif } = useOutletContext();
    const base = `/entreprise/${entrepriseId}`;
    const { data, chargement, erreur, recharger } = useApi(
        `/api/v1/entreprises/${entrepriseId}/tableau-de-bord/technicien`
    );

    const prenom = utilisateur.nom.split(" ")[0];
    const aujourdhui = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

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

    const { indicateurs, interventions, tickets } = data;
    const compte = (groupe) => interventions.filter((i) => i.groupe === groupe).length;
    const sansResultat = interventions.filter((i) => i.statut === "EN_COURS" && !i.resultat_renseigne).length;

    const cartes = [
        { chemin: `${base}/interventions`, icone: "today", valeur: compte("aujourdhui"), libelle: "Aujourd'hui" },
        {
            chemin: `${base}/interventions`,
            icone: "event_busy",
            valeur: compte("retard"),
            libelle: "En retard",
            note: compte("retard") > 0 ? "à démarrer ou replanifier" : undefined,
        },
        { chemin: `${base}/interventions`, icone: "event_upcoming", valeur: compte("a_venir"), libelle: "7 prochains jours" },
        { chemin: `${base}/interventions`, icone: "task_alt", valeur: indicateurs.terminees_30j, libelle: "Terminées (30 jours)" },
    ];

    const alertes = [];
    if (compte("retard") > 0) {
        alertes.push({
            icone: "event_busy",
            texte: `${compte("retard")} ${pluriel(compte("retard"), "intervention")} en retard : démarrez-les ou replanifiez-les`,
            chemin: `${base}/interventions`,
        });
    }
    if (sansResultat > 0) {
        alertes.push({
            icone: "edit_note",
            texte: `${sansResultat} ${pluriel(sansResultat, "intervention")} en cours sans résultat renseigné`,
            chemin: `${base}/interventions`,
        });
    }

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-xl items-start">
            <div className="flex flex-col gap-xl min-w-0">
                <section aria-labelledby="titre-technicien" className="flex flex-col gap-xs">
                    <h1 id="titre-technicien" className="font-headline text-display-lg-mobile sm:text-display-lg text-primary">
                        Bonjour, {prenom}
                    </h1>
                    <p className="font-body text-body-md text-on-surface-variant capitalize">
                        {aujourdhui} · {membreActif.entreprise_nom}
                    </p>
                </section>

                <section aria-label="Indicateurs" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-lg items-stretch">
                    {cartes.map((carte) => (
                        <StatCard key={carte.libelle} {...carte} />
                    ))}
                </section>

                <AgendaTechnicien entrepriseId={entrepriseId} interventions={interventions} onChange={recharger} />

                <ListeTicketsEntreprise
                    entrepriseId={entrepriseId}
                    titre="Mes tickets"
                    tickets={tickets}
                    vide="Aucun ticket en cours."
                    details={(t) => `${t.client_nom}${t.bien_nom ? ` · ${t.bien_nom}` : ""} · mis à jour ${ilYa(t.updated_at)}`}
                />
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
                            { chemin: `${base}/interventions`, icone: "build", texte: "Toutes mes interventions" },
                            { chemin: `${base}/tickets`, icone: "confirmation_number", texte: "Mes tickets" },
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