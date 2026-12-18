import { useState } from "react";
import useApi from "../hooks/useApi";
import { phraseAudit } from "../lib/audit";
import { ilYa } from "../lib/format";

/**
 * AdminAudit
 * Les 100 dernières actions de la plateforme, filtrables par type d'action.
 */
export default function AdminAudit() {
    const [action, setAction] = useState("");
    const { data, chargement, erreur } = useApi(`/api/v1/admin/audit${action ? `?action=${encodeURIComponent(action)}` : ""}`);

    const lignes = data ? data.audit : [];
    const actions = data ? data.actions : [];

    return (
        <main className="flex-1 w-full px-md sm:px-xl py-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-xs">
                <h1 className="font-headline text-headline-lg text-primary">Journal d'audit</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                    Les opérations sensibles de toute la plateforme, de la plus récente à la plus ancienne.
                </p>
            </div>

            <div className="flex flex-col gap-xs max-w-[420px]">
                <label htmlFor="filtre-action" className="font-label text-label-md text-on-surface">
                    Filtrer par action
                </label>
                <select
                    id="filtre-action"
                    value={action}
                    onChange={(e) => setAction(e.target.value)}
                    className="w-full px-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                >
                    <option value="">Toutes les actions</option>
                    {actions.map((a) => (
                        <option key={a} value={a}>
                            {a}
                        </option>
                    ))}
                </select>
            </div>

            {erreur && <p className="font-body text-body-sm text-error-text">{erreur}</p>}
            {chargement && !data && <p className="font-body text-body-md text-on-surface-variant">Chargement…</p>}
            {!chargement && !erreur && lignes.length === 0 && (
                <p className="font-body text-body-md text-on-surface-variant">Aucune action enregistrée.</p>
            )}

            {lignes.length > 0 && (
                <ul className="max-w-[1000px] bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                    {lignes.map((l, index) => {
                        const { icone, texte } = phraseAudit(l.action, l.details);
                        return (
                            <li key={index} className="flex items-start gap-sm p-md">
                                <span className="material-symbols-outlined text-[18px] text-primary mt-xs shrink-0" aria-hidden="true">
                                    {icone}
                                </span>
                                <div className="flex flex-col min-w-0">
                                    <span className="font-body text-body-sm text-on-surface">{texte}</span>
                                    <span className="font-body text-label-sm text-on-surface-variant">
                                        {l.auteur || "Système"}
                                        {l.entreprise_nom && ` · ${l.entreprise_nom}`} · {ilYa(l.created_at)}
                                        {l.adresse_ip && ` · ${l.adresse_ip}`}
                                    </span>
                                    <span className="font-body text-label-sm text-outline tabular-nums">{l.action}</span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </main>
    );
}