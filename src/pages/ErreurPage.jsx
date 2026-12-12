/**
 * ErreurPage
 * Écran affiché quand une erreur inattendue survient.
 * Props : error, reessayer (fonction)
 */
export default function ErreurPage({ error, reessayer }) {
    return (
        <main className="min-h-screen bg-surface flex items-center justify-center px-md py-lg">
            <section
                role="alert"
                className="w-full max-w-[460px] bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg text-center items-center"
            >
                <span
                    className="w-14 h-14 rounded-full bg-error-container text-on-error-container flex items-center justify-center"
                    aria-hidden="true"
                >
                    <span className="material-symbols-outlined text-[28px]">error</span>
                </span>

                <div className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-lg text-on-surface">Une erreur est survenue</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        Cette page n'a pas pu s'afficher correctement. Vous pouvez réessayer ou revenir à l'accueil.
                    </p>
                </div>

                {/* Détail technique : visible seulement en développement */}
                {import.meta.env.DEV && (
                    <pre className="w-full text-left overflow-auto p-sm rounded bg-surface-container-low text-error-text font-body text-body-sm whitespace-pre-wrap">
                        {String(error?.message || error)}
                    </pre>
                )}

                <div className="flex flex-wrap justify-center gap-sm">
                    <button
                        type="button"
                        onClick={reessayer}
                        className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        Réessayer
                    </button>
                    <a
                        href="/"
                        className="inline-flex items-center justify-center px-lg py-sm rounded border border-primary text-primary bg-surface-container-lowest font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        Retour à l'accueil
                    </a>
                </div>
            </section>
        </main>
    );
}