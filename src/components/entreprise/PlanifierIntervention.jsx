import { useState } from "react";
import Champ, { classeInput } from "../Champ";
import { api } from "../../lib/api";
import { typesIntervention } from "../../lib/constantes";

/**
 * PlanifierIntervention
 * Carte de planification d'une intervention, affichée sur la page d'un ticket.
 * Props : entrepriseId, ticketId, estSav (agent ou admin : choisit le technicien),
 *         techniciens (membres TECHNICIEN actifs), onCree (appelée après création)
 */
export default function PlanifierIntervention({ entrepriseId, ticketId, estSav, techniciens, onCree }) {
    const [type, setType] = useState(typesIntervention[0]);
    const [date, setDate] = useState("");
    const [technicienId, setTechnicienId] = useState("");
    const [erreurs, setErreurs] = useState({});
    const [erreurGlobale, setErreurGlobale] = useState("");
    const [succes, setSucces] = useState("");
    const [enCours, setEnCours] = useState(false);

    async function envoyer(e) {
        e.preventDefault();
        setErreurs({});
        setErreurGlobale("");
        setSucces("");

        const e2 = {};
        if (!date) e2.date_debut = "Choisissez une date et une heure.";
        if (estSav && !technicienId) e2.technicien_id = "Choisissez un technicien.";
        if (Object.keys(e2).length > 0) {
            setErreurs(e2);
            return;
        }

        setEnCours(true);
        try {
            const reponse = await api(`/api/v1/entreprises/${entrepriseId}/tickets/${ticketId}/interventions`, {
                method: "POST",
                body: JSON.stringify({
                    type,
                    date_debut: date,
                    technicien_id: estSav ? Number(technicienId) : 0,
                }),
            });
            setSucces(reponse.message);
            setDate("");
            onCree?.();
        } catch (err) {
            setErreurs(err.data?.errors || {});
            setErreurGlobale(err.data?.errors ? "" : err.message);
        } finally {
            setEnCours(false);
        }
    }

    const bordure = (champ) => (erreurs[champ] ? "border-error" : "border-outline-variant");

    return (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm p-lg flex flex-col gap-md">
            <h2 className="font-headline text-headline-sm text-primary">Planifier une intervention</h2>

            {estSav && techniciens.length === 0 && (
                <p className="font-body text-body-sm text-on-warning-container">
                    Aucun technicien actif dans votre entreprise : l'administrateur peut en ajouter dans « Membres ».
                </p>
            )}

            {erreurGlobale && (
                <div
                    role="alert"
                    className="flex items-start gap-sm p-sm rounded bg-error-container text-on-error-container font-body text-body-sm"
                >
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-xs" aria-hidden="true">
                        error
                    </span>
                    <span>{erreurGlobale}</span>
                </div>
            )}
            {succes && (
                <p role="status" className="font-body text-body-sm text-on-success-container bg-success-container p-sm rounded">
                    {succes}
                </p>
            )}

            <form onSubmit={envoyer} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-md">
                <Champ id="type-intervention" label="Type" erreur={erreurs.type}>
                    <select
                        id="type-intervention"
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className={`${classeInput} ${bordure("type")}`}
                    >
                        {typesIntervention.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                </Champ>

                <Champ id="date-intervention" label="Date et heure prévues" erreur={erreurs.date_debut}>
                    <input
                        id="date-intervention"
                        type="datetime-local"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        aria-invalid={!!erreurs.date_debut}
                        aria-describedby="date-intervention-error"
                        className={`${classeInput} ${bordure("date_debut")}`}
                    />
                </Champ>

                {estSav && (
                    <Champ id="technicien-intervention" label="Technicien" erreur={erreurs.technicien_id}>
                        <select
                            id="technicien-intervention"
                            value={technicienId}
                            onChange={(e) => setTechnicienId(e.target.value)}
                            className={`${classeInput} ${bordure("technicien_id")}`}
                        >
                            <option value="">Choisissez un technicien</option>
                            {techniciens.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.nom}
                                </option>
                            ))}
                        </select>
                    </Champ>
                )}

                <div className="md:col-span-2">
                    <button
                        type="submit"
                        disabled={enCours || (estSav && techniciens.length === 0)}
                        className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {enCours ? "Planification…" : "Planifier"}
                    </button>
                </div>
            </form>
        </section>
    );
}