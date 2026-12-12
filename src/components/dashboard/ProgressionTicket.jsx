/**
 * ProgressionTicket
 * Barre en 4 étapes. Prop : etape (0 = Ouvert, 1 = En cours, 2 = Résolu, 3 = Clôturé)
 */
const etapes = ["Ouvert", "En cours", "Résolu", "Clôturé"];

export default function ProgressionTicket({ etape }) {
    return (
        <div className="grid grid-cols-4 gap-sm py-sm" aria-label="Progression du ticket">
            {etapes.map((nom, i) => {
                const terminee = i < etape;
                const actuelle = i === etape;
                const derniere = i === etapes.length - 1;

                return (
                    <div key={nom} className="flex flex-col gap-xs">
                        <div className="flex items-center gap-xs">
                            <span
                                className={`rounded-full shrink-0 ${actuelle
                                        ? "w-3 h-3 bg-primary ring-2 ring-secondary/40"
                                        : terminee
                                            ? "w-2.5 h-2.5 bg-secondary"
                                            : "w-2.5 h-2.5 bg-outline-variant"
                                    }`}
                                aria-hidden="true"
                            />
                            {!derniere && (
                                <div className={`h-1 flex-1 rounded-full ${terminee ? "bg-secondary" : "bg-outline-variant"}`} />
                            )}
                        </div>
                        <span
                            className={`font-label text-label-sm ${actuelle ? "font-semibold text-primary" : "text-on-surface-variant"
                                }`}
                        >
                            {nom}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}