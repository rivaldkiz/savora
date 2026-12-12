import { useState } from "react";
import { useNavigate } from "react-router";
import BienCard from "../components/dashboard/BienCard";
import useApi from "../hooks/useApi";
import { versCarteBien } from "../lib/adapters";

/**
 * MesBiens
 * Liste complète des biens du client, avec recherche et onglets par état de garantie.
 */

// Catégorie d'un bien selon sa garantie : active | bientot | expiree | aucune
function categorieGarantie(bien) {
    return bien.garantie ? bien.garantie.etat : "aucune";
}

const onglets = [
    { id: "tous", libelle: "Tous", categories: null },
    { id: "actives", libelle: "Garantie active", categories: ["active", "bientot"] },
    { id: "bientot", libelle: "Expire bientôt", categories: ["bientot"] },
    { id: "terminees", libelle: "Expirée / sans garantie", categories: ["expiree", "aucune"] },
];

export default function MesBiens() {
    const navigate = useNavigate();
    const { data, chargement, erreur } = useApi("/api/v1/client/biens");
    const [ongletActif, setOngletActif] = useState("tous");
    const [recherche, setRecherche] = useState("");

    const biens = data ? data.biens : [];
    const terme = recherche.trim().toLowerCase();

    // Biens qui correspondent à la recherche (sans le filtre d'onglet, pour les compteurs)
    const correspondants = biens.filter(
        (b) =>
            !terme ||
            b.nom.toLowerCase().includes(terme) ||
            b.reference.toLowerCase().includes(terme) ||
            b.entreprise.toLowerCase().includes(terme)
    );
    const dansOnglet = (onglet) =>
        onglet.categories ? correspondants.filter((b) => onglet.categories.includes(categorieGarantie(b))) : correspondants;

    const affiches = dansOnglet(onglets.find((o) => o.id === ongletActif));

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">Mes biens</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    Retrouvez vos produits, leurs garanties et déclarez un problème en quelques clics.
                </p>
            </div>

            {/* Recherche */}
            <div className="relative w-full max-w-[420px]">
                <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-md top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                >
                    search
                </span>
                <input
                    type="search"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                    placeholder="Rechercher un produit, une entreprise…"
                    aria-label="Rechercher parmi vos biens"
                    className="w-full pl-2xl pr-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
            </div>

            {/* Onglets */}
            <div role="tablist" aria-label="Filtrer les biens" className="flex flex-wrap gap-sm border-b border-outline-variant">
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
                            {onglet.libelle}{" "}
                            <span className="font-body text-body-sm tabular-nums">({dansOnglet(onglet).length})</span>
                        </button>
                    );
                })}
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}

            {!chargement && !erreur && affiches.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">
                    {biens.length === 0
                        ? "Aucun bien enregistré pour le moment. Vos achats apparaîtront ici dès qu'une entreprise les enregistre."
                        : "Aucun bien ne correspond à votre recherche."}
                </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-lg items-stretch">
                {affiches.map((b) => (
                    <BienCard
                        key={b.id}
                        bien={versCarteBien(b)}
                        onDeclarer={(carte) => navigate(`/mes-tickets/nouveau?bien=${carte.id}`)}
                    />
                ))}
            </div>
        </main>
    );
}