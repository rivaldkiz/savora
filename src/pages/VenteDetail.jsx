import { Link, useOutletContext, useParams } from "react-router";
import useApi from "../hooks/useApi";
import { typesGarantie } from "../lib/adapters";
import { dateCourte, dateLongue, montantFcfa } from "../lib/format";

/**
 * VenteDetail
 * Détail d'une vente : client, lignes, biens générés et leur garantie.
 */
export default function VenteDetail() {
    const { entrepriseId, acquisitionId } = useParams();
    const { membreActif } = useOutletContext();
    const { data, chargement, erreur } = useApi(`/api/v1/entreprises/${entrepriseId}/ventes/${acquisitionId}`);

    if (membreActif.role !== "ADMIN_ENTREPRISE") {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-on-surface">Seul l'administrateur peut consulter les ventes.</p>
            </main>
        );
    }
    if (chargement && !data) {
        return <p className="p-lg font-body text-body-md text-on-surface-variant">Chargement…</p>;
    }
    if (erreur) {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl flex flex-col gap-md">
                <p className="font-body text-body-md text-error-text">{erreur}</p>
                <Link to={`/entreprise/${entrepriseId}/ventes`} className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Ventes
                </Link>
            </main>
        );
    }

    const { vente, lignes, biens } = data;

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[920px] flex flex-col gap-lg">
                <Link to={`/entreprise/${entrepriseId}/ventes`} className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Ventes
                </Link>

                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <div className="flex flex-wrap items-center justify-between gap-md">
                        <h1 className="font-headline text-headline-lg text-primary">
                            {vente.numero_facture ? `Facture ${vente.numero_facture}` : `Vente n° ${vente.id}`}
                        </h1>
                        <span className="font-headline text-headline-md text-primary tabular-nums">{montantFcfa(vente.montant_total)}</span>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md font-body text-body-md">
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Date d'achat</dt>
                            <dd className="text-on-surface">{dateLongue(vente.date_achat)}</dd>
                        </div>
                        <div>
                            <dt className="text-on-surface-variant text-body-sm">Client</dt>
                            <dd className="text-on-surface">{vente.client_nom || "—"}</dd>
                            <dd className="text-on-surface-variant text-body-sm">
                                {[vente.client_email, vente.client_telephone].filter(Boolean).join(" · ")}
                            </dd>
                        </div>
                    </dl>

                    {vente.en_attente && (
                        <p className="font-body text-body-sm text-on-warning-container bg-warning-container p-sm rounded">
                            Ce client n'a pas encore de compte. Ses biens lui seront rattachés automatiquement quand il s'inscrira
                            avec l'adresse {vente.client_email}.
                        </p>
                    )}
                </section>

                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Lignes d'achat</h2>
                    <ul className="divide-y divide-outline-variant">
                        {lignes.map((l) => (
                            <li key={l.id} className="flex flex-wrap items-start justify-between gap-sm py-sm">
                                <div className="flex flex-col">
                                    <span className="font-label text-label-md text-on-surface">{l.nom_produit}</span>
                                    <span className="font-body text-body-sm text-on-surface-variant">
                                        {l.reference_produit && `Réf. ${l.reference_produit} · `}
                                        {l.quantite} × {montantFcfa(l.prix_unitaire)} ·{" "}
                                        {l.duree_garantie ? `garantie ${l.duree_garantie} mois` : "sans garantie"}
                                    </span>
                                </div>
                                <span className="font-label text-label-md text-on-surface tabular-nums">{montantFcfa(l.montant)}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">Biens générés ({biens.length})</h2>
                    <ul className="flex flex-col gap-sm">
                        {biens.map((b) => {
                            const ligne = lignes.find((l) => l.id === b.ligne_id);
                            return (
                                <li key={b.id} className="flex flex-wrap items-center justify-between gap-sm p-md rounded-md bg-surface">
                                    <span className="font-label text-label-md text-on-surface">
                                        {ligne ? ligne.nom_produit : "Bien"} <span className="text-on-surface-variant tabular-nums">· n° {b.id}</span>
                                    </span>
                                    <span className="font-body text-body-sm text-on-surface-variant">
                                        {b.garantie_type
                                            ? `${typesGarantie[b.garantie_type] || b.garantie_type} · jusqu'au ${dateCourte(b.garantie_fin)}${b.jours_restants < 0 ? " (expirée)" : ""
                                            }`
                                            : "Sans garantie"}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            </div>
        </main>
    );
}