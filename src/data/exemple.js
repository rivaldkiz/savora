// Données d'exemple : à remplacer par des appels à l'API Drogon.

export const stats = [
    { chemin: "/mes-biens", icone: "devices", valeur: 12, libelle: "Biens enregistrés" },
    {
        chemin: "/mes-biens",
        icone: "verified_user",
        valeur: 9,
        libelle: "Garanties actives",
        note: "dont 1 expire dans moins de 30 jours",
    },
    { chemin: "/mes-tickets", icone: "confirmation_number", valeur: 2, libelle: "Tickets en cours" },
];

export const biens = [
    {
        id: 1,
        nom: "Ordinateur portable HP 15",
        reference: "HP15-FD0",
        description: "Vendu par TechniPlus Douala · acheté le 12 mars 2026 · facture FACT-0187",
        garantie: {
            type: "Garantie constructeur",
            periode: "12 mars 2026 → 12 mars 2027",
            progression: 75,
            etat: "success", // success | warning
            texte: "Il reste 3 mois de garantie",
            couverture: "Couvre les pannes matérielles",
        },
    },
    {
        id: 2,
        nom: "Téléphone Tecno Spark",
        reference: "TECNO-SP10",
        description: "Vendu par TechniPlus Douala · acheté le 21 déc. 2025 · facture FACT-0142",
        garantie: {
            type: "Garantie commerciale",
            periode: "21 déc. 2025 → 21 déc. 2026",
            progression: 95,
            etat: "warning",
            texte: "Expire le 21 déc. 2026 · plus que 17 jours",
            couverture: "Couvre les pannes matérielles",
        },
    },
];

// etape : 0 = Ouvert, 1 = En cours, 2 = Résolu, 3 = Clôturé
export const tickets = [
    {
        id: 1,
        reference: "TK-0042",
        categorie: "Panne technique",
        temps: "il y a 2 h",
        titre: "Écran qui ne s'allume plus",
        bien: "Ordinateur portable HP 15 · TechniPlus Douala",
        etape: 1,
        agent: { initiales: "PE", nom: "Paul Essomba" },
        intervention: "Intervention prévue le 12 déc. à 10 h",
        note: "Garantie valide à la date de la demande · priorité normale",
    },
    {
        id: 2,
        reference: "TK-0038",
        categorie: "Défaut de fabrication",
        temps: "il y a 4 jours",
        titre: "Télévision LG, plus d'image",
        bien: 'Télévision LG 43" · TechniPlus Douala',
        etape: 2,
        agent: { initiales: "BN", nom: "Brigitte Ngono" },
        action: { texte: "Confirmer la résolution", chemin: "/mes-tickets" },
        note: "Garantie valide à la date de la demande · priorité normale",
    },
];

// ton : normal | warning | success
export const notificationsExemple = [
    { id: 1, icone: "confirmation_number", ton: "normal", titre: "Ticket TK-0042 en cours", message: "Un technicien a pris en charge votre réclamation.", temps: "il y a 2 h", lue: false },
    { id: 2, icone: "event", ton: "normal", titre: "Intervention planifiée", message: "Samuel Nkou passera le 12 déc. à 10 h.", temps: "il y a 5 h", lue: false },
    { id: 3, icone: "schedule", ton: "warning", titre: "Garantie bientôt terminée", message: "Celle du Téléphone Tecno Spark expire le 21 déc.", temps: "hier", lue: false },
    { id: 4, icone: "inventory_2", ton: "normal", titre: "Nouveau bien ajouté", message: "Réfrigérateur Samsung acheté chez TechniPlus Douala.", temps: "il y a 2 jours", lue: true },
    { id: 5, icone: "check_circle", ton: "success", titre: "Ticket TK-0038 résolu", message: "Votre réclamation sur la Télévision LG est résolue.", temps: "il y a 4 jours", lue: true },
];