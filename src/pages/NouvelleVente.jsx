import { useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router";
import Champ, { classeInput } from "../components/Champ";
import useApi from "../hooks/useApi";
import { api } from "../lib/api";
import { typesGarantie } from "../lib/adapters";
import { montantFcfa } from "../lib/format";

/**
 * NouvelleVente
 * Enregistrement d'une vente : client, lignes d'achat, garantie.
 * Génère un bien client par exemplaire vendu.
 */
function aujourdhui() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

let compteur = 0;
const nouvelleLigne = () => ({ cle: ++compteur, produitId: "", nom: "", reference: "", quantite: "1", prix: "", garantie: "12" });

export default function NouvelleVente() {
    const { entrepriseId } = useParams();
    const { membreActif } = useOutletContext();
    const navigate = useNavigate();
    const produits = useApi(`/api/v1/entreprises/${entrepriseId}/produits`);

    const [client, setClient] = useState({ email: "", nom: "", telephone: "" });
    const [vente, setVente] = useState({
        facture: "",
        date: aujourdhui(),
        typeGarantie: "COMMERCIALE",
        couverture: "",
        conditions: "",
        exclusions: "",
    });
    const [lignes, setLignes] = useState([nouvelleLigne()]);
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [enCours, setEnCours] = useState(false);

    if (membreActif.role !== "ADMIN_ENTREPRISE") {
        return (
            <main className="flex-1 px-md sm:px-xl py-xl">
                <p className="font-body text-body-md text-on-surface">
                    Seul l'administrateur de l'entreprise peut enregistrer une vente.
                </p>
            </main>
        );
    }

    const catalogue = produits.data ? produits.data.produits.filter((p) => p.statut === "ACTIF") : [];
    const total = lignes.reduce((somme, l) => somme + (Number(l.quantite) || 0) * (Number(l.prix) || 0), 0);
    const nbArticles = lignes.reduce((somme, l) => somme + (Number(l.quantite) || 0), 0);

    function changerLigne(cle, champs) {
        setLignes(lignes.map((l) => (l.cle === cle ? { ...l, ...champs } : l)));
    }

    // Choisir un produit du catalogue remplit le nom, la référence et le prix
    function choisirProduit(cle, produitId) {
        const p = catalogue.find((x) => String(x.id) === produitId);
        if (!p) {
            changerLigne(cle, { produitId: "", nom: "", reference: "" });
            return;
        }
        changerLigne(cle, { produitId, nom: p.nom, reference: p.reference, prix: p.prix === null ? "" : String(p.prix) });
    }

    async function enregistrer(e) {
        e.preventDefault();
        setErreurs({});
        setErreurGlobale("");

        // Contrôles locaux ; le serveur refait tous les contrôles
        const e2 = {};
        if (!/^\S+@\S+\.\S+$/.test(client.email.trim())) e2.client_email = "Adresse e-mail du client invalide.";
        if (client.telephone.trim() && !/^\d{9}$/.test(client.telephone.replace(/\s/g, "")))
            e2.client_telephone = "Le numéro doit contenir 9 chiffres.";
        if (!vente.date) e2.date_achat = "Choisissez la date d'achat.";
        const incomplete = lignes.findIndex((l) => !l.produitId && !l.nom.trim());
        if (incomplete >= 0) e2.lignes = `Ligne ${incomplete + 1} : choisissez un produit ou saisissez son nom.`;
        if (Object.keys(e2).length > 0) {
            setErreurs(e2);
            return;
        }

        setEnCours(true);
        try {
            const reponse = await api(`/api/v1/entreprises/${entrepriseId}/ventes`, {
                method: "POST",
                body: JSON.stringify({
                    client_email: client.email.trim(),
                    client_nom: client.nom.trim(),
                    client_telephone: client.telephone.trim() ? "+237" + client.telephone.replace(/\s/g, "") : "",
                    numero_facture: vente.facture.trim(),
                    date_achat: vente.date,
                    type_garantie: vente.typeGarantie,
                    couverture: vente.couverture.trim(),
                    conditions: vente.conditions.trim(),
                    exclusions: vente.exclusions.trim(),
                    lignes: lignes.map((l) => ({
                        produit_id: l.produitId ? Number(l.produitId) : 0,
                        nom_produit: l.nom.trim(),
                        reference_produit: l.reference.trim(),
                        quantite: Math.trunc(Number(l.quantite)) || 0,
                        prix_unitaire: Number(l.prix) || 0,
                        duree_garantie: Math.trunc(Number(l.garantie)) || 0,
                    })),
                }),
            });
            navigate(`/entreprise/${entrepriseId}/ventes/${reponse.id}`);
        } catch (err) {
            setErreurs(err.data?.errors || {});
            setErreurGlobale(err.data?.errors ? "" : err.message);
        } finally {
            setEnCours(false);
        }
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl">
            <div className="w-full max-w-[920px] flex flex-col gap-lg">
                <Link to={`/entreprise/${entrepriseId}/ventes`} className="font-label text-label-md text-primary hover:underline w-fit">
                    ← Ventes
                </Link>

                <header className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-primary">Nouvelle vente</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        Un bien est créé pour chaque exemplaire vendu, avec sa garantie.
                    </p>
                </header>

                {erreurGlobale && (
                    <div role="alert" className="flex items-start gap-sm p-sm rounded bg-error-container text-on-error-container font-body text-body-sm">
                        <span className="material-symbols-outlined text-[18px] shrink-0 mt-xs" aria-hidden="true">
                            error
                        </span>
                        <span>{erreurGlobale}</span>
                    </div>
                )}

                <form onSubmit={enregistrer} noValidate className="flex flex-col gap-lg">
                    {/* Client */}
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        <h2 className="font-headline text-headline-sm text-primary">Client</h2>
                        <p className="font-body text-body-sm text-on-surface-variant">
                            Si le client n'a pas encore de compte, la vente est conservée : ses biens lui seront rattachés
                            automatiquement quand il s'inscrira avec cette adresse e-mail.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                            <Champ id="client_email" label="Adresse e-mail du client" erreur={erreurs.client_email}>
                                <input
                                    id="client_email"
                                    type="email"
                                    inputMode="email"
                                    placeholder="client@exemple.cm"
                                    value={client.email}
                                    onChange={(e) => setClient({ ...client, email: e.target.value })}
                                    aria-invalid={!!erreurs.client_email}
                                    aria-describedby="client_email-error"
                                    className={`${classeInput} ${bordure("client_email")}`}
                                />
                            </Champ>
                            <Champ id="client_nom" label="Nom du client (facultatif)" erreur={erreurs.client_nom}>
                                <input
                                    id="client_nom"
                                    type="text"
                                    value={client.nom}
                                    onChange={(e) => setClient({ ...client, nom: e.target.value })}
                                    className={`${classeInput} ${bordure("client_nom")}`}
                                />
                            </Champ>
                            <Champ id="client_telephone" label="Téléphone (facultatif)" erreur={erreurs.client_telephone}>
                                <div className={`flex items-stretch rounded border bg-surface-container-lowest focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 ${bordure("client_telephone")}`}>
                                    <span className="inline-flex items-center px-md bg-surface-container-low border-r border-outline-variant text-on-surface-variant font-label text-label-md rounded-l select-none tabular-nums" aria-hidden="true">
                                        +237
                                    </span>
                                    <input
                                        id="client_telephone"
                                        type="tel"
                                        inputMode="numeric"
                                        placeholder="6XX XXX XXX"
                                        value={client.telephone}
                                        onChange={(e) => setClient({ ...client, telephone: e.target.value })}
                                        aria-describedby="client_telephone-error"
                                        className="w-full px-md py-sm rounded-r border-0 bg-transparent text-on-surface font-body text-body-md placeholder:text-outline focus:ring-0 focus:outline-none tabular-nums"
                                    />
                                </div>
                            </Champ>
                        </div>
                    </section>

                    {/* Achat */}
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        <h2 className="font-headline text-headline-sm text-primary">Achat</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
                            <Champ id="numero_facture" label="N° de facture (facultatif)" erreur={erreurs.numero_facture}>
                                <input
                                    id="numero_facture"
                                    type="text"
                                    maxLength={100}
                                    value={vente.facture}
                                    onChange={(e) => setVente({ ...vente, facture: e.target.value })}
                                    className={`${classeInput} ${bordure("numero_facture")}`}
                                />
                            </Champ>
                            <Champ id="date_achat" label="Date d'achat" erreur={erreurs.date_achat}>
                                <input
                                    id="date_achat"
                                    type="date"
                                    max={aujourdhui()}
                                    value={vente.date}
                                    onChange={(e) => setVente({ ...vente, date: e.target.value })}
                                    aria-describedby="date_achat-error"
                                    className={`${classeInput} ${bordure("date_achat")}`}
                                />
                            </Champ>
                            <Champ id="type_garantie" label="Type de garantie" erreur={erreurs.type_garantie}>
                                <select
                                    id="type_garantie"
                                    value={vente.typeGarantie}
                                    onChange={(e) => setVente({ ...vente, typeGarantie: e.target.value })}
                                    className={`${classeInput} ${bordure("type_garantie")}`}
                                >
                                    {Object.entries(typesGarantie).map(([valeur, libelle]) => (
                                        <option key={valeur} value={valeur}>
                                            {libelle}
                                        </option>
                                    ))}
                                </select>
                            </Champ>
                        </div>
                    </section>

                    {/* Lignes */}
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        <h2 className="font-headline text-headline-sm text-primary">Produits vendus</h2>

                        {erreurs.lignes && (
                            <p role="alert" className="font-body text-body-sm text-error-text">
                                {erreurs.lignes}
                            </p>
                        )}

                        {lignes.map((l, index) => (
                            <div key={l.cle} className="flex flex-col gap-sm p-md rounded-md bg-surface">
                                <div className="flex items-center justify-between gap-sm">
                                    <span className="font-label text-label-md text-on-surface">Ligne {index + 1}</span>
                                    {lignes.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setLignes(lignes.filter((x) => x.cle !== l.cle))}
                                            className="font-label text-label-sm text-error-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error rounded-sm"
                                        >
                                            Retirer
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
                                    <div className="flex flex-col gap-xs">
                                        <label htmlFor={`produit-${l.cle}`} className="font-label text-label-md text-on-surface">
                                            Produit du catalogue
                                        </label>
                                        <select
                                            id={`produit-${l.cle}`}
                                            value={l.produitId}
                                            onChange={(e) => choisirProduit(l.cle, e.target.value)}
                                            className={`${classeInput} border-outline-variant`}
                                        >
                                            <option value="">Autre produit (saisie libre)</option>
                                            {catalogue.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.nom} · {p.reference}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex flex-col gap-xs">
                                        <label htmlFor={`nom-${l.cle}`} className="font-label text-label-md text-on-surface">
                                            Nom du produit
                                        </label>
                                        <input
                                            id={`nom-${l.cle}`}
                                            type="text"
                                            maxLength={180}
                                            value={l.nom}
                                            disabled={!!l.produitId}
                                            onChange={(e) => changerLigne(l.cle, { nom: e.target.value })}
                                            className={`${classeInput} border-outline-variant`}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-sm">
                                    <div className="flex flex-col gap-xs">
                                        <label htmlFor={`ref-${l.cle}`} className="font-label text-label-md text-on-surface">
                                            Référence
                                        </label>
                                        <input
                                            id={`ref-${l.cle}`}
                                            type="text"
                                            maxLength={100}
                                            value={l.reference}
                                            disabled={!!l.produitId}
                                            onChange={(e) => changerLigne(l.cle, { reference: e.target.value })}
                                            className={`${classeInput} border-outline-variant`}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-xs">
                                        <label htmlFor={`qte-${l.cle}`} className="font-label text-label-md text-on-surface">
                                            Quantité
                                        </label>
                                        <input
                                            id={`qte-${l.cle}`}
                                            type="number"
                                            min="1"
                                            max="50"
                                            inputMode="numeric"
                                            value={l.quantite}
                                            onChange={(e) => changerLigne(l.cle, { quantite: e.target.value })}
                                            className={`${classeInput} border-outline-variant tabular-nums`}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-xs">
                                        <label htmlFor={`prix-${l.cle}`} className="font-label text-label-md text-on-surface">
                                            Prix unitaire (FCFA)
                                        </label>
                                        <input
                                            id={`prix-${l.cle}`}
                                            type="number"
                                            min="0"
                                            step="1"
                                            inputMode="numeric"
                                            value={l.prix}
                                            onChange={(e) => changerLigne(l.cle, { prix: e.target.value })}
                                            className={`${classeInput} border-outline-variant tabular-nums`}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-xs">
                                        <label htmlFor={`garantie-${l.cle}`} className="font-label text-label-md text-on-surface">
                                            Garantie (mois)
                                        </label>
                                        <input
                                            id={`garantie-${l.cle}`}
                                            type="number"
                                            min="0"
                                            max="120"
                                            inputMode="numeric"
                                            value={l.garantie}
                                            onChange={(e) => changerLigne(l.cle, { garantie: e.target.value })}
                                            className={`${classeInput} border-outline-variant tabular-nums`}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button
                            type="button"
                            disabled={lignes.length >= 20}
                            onClick={() => setLignes([...lignes, nouvelleLigne()])}
                            className="w-fit inline-flex items-center gap-sm px-md py-sm rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-md hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                add
                            </span>
                            Ajouter une ligne
                        </button>

                        <p className="font-label text-label-lg text-primary tabular-nums pt-sm border-t border-outline-variant">
                            Total : {montantFcfa(total)} · {nbArticles} exemplaire{nbArticles > 1 ? "s" : ""}
                        </p>
                    </section>

                    {/* Détails de la garantie */}
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
                        <h2 className="font-headline text-headline-sm text-primary">Détails de la garantie (facultatif)</h2>
                        <p className="font-body text-body-sm text-on-surface-variant">
                            Ces textes sont communs à tous les produits de la vente et visibles par le client.
                        </p>
                        <Champ id="couverture" label="Ce qui est couvert" erreur={erreurs.couverture}>
                            <textarea id="couverture" rows={2} value={vente.couverture} onChange={(e) => setVente({ ...vente, couverture: e.target.value })} className={`${classeInput} ${bordure("couverture")} resize-y`} />
                        </Champ>
                        <Champ id="conditions" label="Conditions" erreur={erreurs.conditions}>
                            <textarea id="conditions" rows={2} value={vente.conditions} onChange={(e) => setVente({ ...vente, conditions: e.target.value })} className={`${classeInput} ${bordure("conditions")} resize-y`} />
                        </Champ>
                        <Champ id="exclusions" label="Exclusions" erreur={erreurs.exclusions}>
                            <textarea id="exclusions" rows={2} value={vente.exclusions} onChange={(e) => setVente({ ...vente, exclusions: e.target.value })} className={`${classeInput} ${bordure("exclusions")} resize-y`} />
                        </Champ>
                    </section>

                    <div className="flex flex-wrap gap-sm">
                        <button
                            type="submit"
                            disabled={enCours}
                            className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {enCours ? "Enregistrement…" : "Enregistrer la vente"}
                        </button>
                        <Link
                            to={`/entreprise/${entrepriseId}/ventes`}
                            className="inline-flex items-center justify-center px-lg py-sm rounded border border-outline-variant text-on-surface bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low"
                        >
                            Annuler
                        </Link>
                    </div>
                </form>
            </div>
        </main>
    );
}