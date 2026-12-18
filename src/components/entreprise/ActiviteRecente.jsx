import { phraseAudit } from "../../lib/audit";
import { ilYa } from "../../lib/format";

/**
 * ActiviteRecente
 * Les 10 dernières actions de l'entreprise, tirées du journal d'audit.
 * Props : activite
 */
export default function ActiviteRecente({ activite }) {
    return (
        <section className="flex flex-col gap-md">
            <h2 className="font-headline text-headline-md text-primary">Activité récente</h2>

            {activite.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant">Aucune activité pour le moment.</p>
            ) : (
                <ul className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden divide-y divide-outline-variant">
                    {activite.map((a, index) => {
                        const { icone, texte } = phraseAudit(a.action, a.details);
                        return (
                            <li key={index} className="flex items-start gap-sm p-md">
                                <span
                                    className="material-symbols-outlined text-[18px] text-primary mt-xs shrink-0"
                                    aria-hidden="true"
                                >
                                    {icone}
                                </span>
                                <div className="flex flex-col min-w-0">
                                    <span className="font-body text-body-sm text-on-surface">{texte}</span>
                                    <span className="font-body text-label-sm text-on-surface-variant">
                                        {a.auteur || "Système"} · {ilYa(a.created_at)}
                                    </span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}