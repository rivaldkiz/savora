/**
 * BarreFiltres
 * Recherche et onglets partagés par les pages d'administration.
 * Props : recherche, onRecherche, placeholder, onglets [{ id, libelle, nombre }], actif, onChange
 */
export default function BarreFiltres({ recherche, onRecherche, placeholder, onglets = [], actif, onChange }) {
    return (
        <>
            {onRecherche && (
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
                        onChange={(e) => onRecherche(e.target.value)}
                        placeholder={placeholder}
                        aria-label={placeholder}
                        className="w-full pl-2xl pr-md py-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    />
                </div>
            )}

            {onglets.length > 0 && (
                <div role="tablist" className="flex flex-wrap gap-sm border-b border-outline-variant">
                    {onglets.map((o) => (
                        <button
                            key={o.id}
                            type="button"
                            role="tab"
                            aria-selected={o.id === actif}
                            onClick={() => onChange(o.id)}
                            className={`px-md py-sm font-label text-label-lg border-b-2 -mb-px transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${o.id === actif ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            {o.libelle} <span className="font-body text-body-sm tabular-nums">({o.nombre})</span>
                        </button>
                    ))}
                </div>
            )}
        </>
    );
}