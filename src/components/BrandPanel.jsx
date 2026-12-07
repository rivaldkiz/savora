// src/components/BrandPanel.jsx

/**
 * BrandPanel
 * Panneau de marque des pages login / register.
 * - mobile : en-tête compact (logo seul)
 * - desktop (lg) : colonne gauche avec message et avantages
 */

const avantages = [
    { icone: "inventory_2", texte: "Retrouver ses produits et garanties à tout moment" },
    { icone: "edit_document", texte: "Déclarer une réclamation en ligne en quelques clics" },
    { icone: "track_changes", texte: "Suivre l'avancement de chaque intervention" },
];

export default function BrandPanel() {
    return (
        <aside className="lg:col-span-5 bg-primary text-on-primary px-md py-md lg:px-xl lg:py-2xl flex flex-col justify-between">
            <div className="flex flex-col gap-2xl">
                {/* Logo : SAV (700) + ora (500), collés */}
                <a
                    href="/"
                    className="inline-block w-fit font-display text-headline-md text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary rounded-sm"
                    aria-label="SAVora, retour à l'accueil"
                >
                    <span className="font-bold">SAV</span>
                    <span className="font-medium">ora</span>
                </a>

                {/* Contenu éditorial : desktop uniquement */}
                <div className="hidden lg:flex flex-col gap-lg">
                    <div className="flex flex-col gap-sm">
                        <span className="inline-flex w-fit items-center px-sm py-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                            Compte client gratuit
                        </span>
                        <h1 className="font-headline text-display-lg text-on-primary text-balance">
                            Vos biens et garanties toujours sous la main
                        </h1>
                    </div>

                    <ul className="flex flex-col gap-md" aria-label="Avantages du compte client gratuit">
                        {avantages.map((avantage) => (
                            <li key={avantage.icone} className="flex items-start gap-sm">
                                <span
                                    className="material-symbols-outlined text-secondary text-[22px] shrink-0 mt-xs"
                                    aria-hidden="true"
                                >
                                    {avantage.icone}
                                </span>
                                <span className="font-body text-body-lg text-on-primary">
                                    {avantage.texte}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <p className="hidden lg:block font-body text-body-sm text-primary-container">
                Plateforme de suivi après-vente pour particuliers et entreprises au Cameroun.
            </p>
        </aside>
    );
}