import { useState } from "react";
import BarreFiltres from "../components/admin/BarreFiltres";
import useApi from "../hooks/useApi";
import { couleursPaiement, libellesModePaiement, libellesPaiement } from "../lib/constantes";
import { dateCourte, montantFcfa } from "../lib/format";

/**
 * AdminPaiements
 * Les 100 derniers paiements d'abonnement de la plateforme (simulés tant qu'aucun opérateur n'est branché).
 */
export default function AdminPaiements() {
    const { data, chargement, erreur } = useApi("/api/v1/admin/paiements");
    const [recherche, setRecherche] = useState("");
    const [onglet, setOnglet] = useState("tous");

    const paiements = data ? data.paiements : [];
    const terme = recherche.trim().toLowerCase();
    const correspondants = paiements.filter(
        (p) =>
            !terme ||
            p.entreprise_nom.toLowerCase().includes(terme) ||
            p.plan_nom.toLowerCase().includes(terme) ||
            p.reference.toLowerCase().includes(terme)
    );
    const compte = (statut) => correspondants.filter((p) => p.statut === statut).length;
    const onglets = [
        { id: "tous", libelle: "Tous", nombre: correspondants.length },
        { id: "REUSSI", libelle: "Réussis", nombre: compte("REUSSI") },
        { id: "ECHOUE", libelle: "Échoués", nombre: compte("ECHOUE") },
        { id: "ANNULE", libelle: "Annulés", nombre: compte("ANNULE") },
    ];
    const affiches = onglet === "tous" ? correspondants : correspondants.filter((p) => p.statut === onglet);

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">Paiements</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    Les paiements d'abonnement des entreprises (simulation : aucun argent réel).
                </p>
            </div>

            <BarreFiltres
                recherche={recherche}
                onRecherche={setRecherche}
                placeholder="Entreprise, plan, référence…"
                onglets={onglets}
                actif={onglet}
                onChange={setOnglet}
            />

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && affiches.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucun paiement.</p>
            )}

            <div className="flex flex-col gap-md max-w-[1000px]">
                {affiches.map((p) => (
                    <article
                        key={p.id}
                        className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-md flex flex-wrap items-center justify-between gap-md"
                    >
                        <div className="flex flex-col min-w-0">
                            <span className="font-label text-label-md text-on-surface">
                                {p.entreprise_nom} · {p.plan_nom} · {montantFcfa(p.montant)}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                                {libellesModePaiement[p.mode_paiement] || p.mode_paiement} · {dateCourte(p.created_at)}
                            </span>
                            <span className="font-body text-label-sm text-on-surface-variant tabular-nums break-all">{p.reference}</span>
                        </div>
                        <span className={`px-sm py-xs rounded-full font-label text-label-sm ${couleursPaiement[p.statut]}`}>
                            {libellesPaiement[p.statut] || p.statut}
                        </span>
                    </article>
                ))}
            </div>
        </main>
    );
}