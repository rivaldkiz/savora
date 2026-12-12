import { Link } from "react-router";

/**
 * Page404
 * Affichée quand aucune route ne correspond à l'adresse saisie.
 */
export default function Page404() {
    return (
        <main className="min-h-screen bg-surface flex items-center justify-center px-md py-lg">
            <section className="w-full max-w-[460px] bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg text-center items-center">
                <span className="font-display text-display-lg text-primary">404</span>
                <div className="flex flex-col gap-xs">
                    <h1 className="font-headline text-headline-md text-on-surface">Page introuvable</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                        L'adresse demandée n'existe pas ou a été déplacée.
                    </p>
                </div>
                <Link
                    to="/"
                    className="inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                    Retour à l'accueil
                </Link>
            </section>
        </main>
    );
}