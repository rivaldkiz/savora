// Catégories (doivent être identiques à celles de TicketController.cc)
export const categories = [
    "Panne technique",
    "Défaut de fabrication",
    "Problème de fonctionnement",
    "Demande de réparation",
    "Demande de remplacement",
    "Réclamation commerciale",
    "Demande d'information",
];

export const libellesStatut = {
    OUVERT: "Ouvert",
    EN_COURS: "En cours",
    EN_ATTENTE_CLIENT: "En attente de votre réponse",
    RESOLU: "Résolu",
    CLOTURE: "Clôturé",
};

// Étape de la barre de progression : 0 Ouvert, 1 En cours, 2 Résolu, 3 Clôturé
export const etapeDuStatut = {
    OUVERT: 0,
    EN_COURS: 1,
    EN_ATTENTE_CLIENT: 1,
    RESOLU: 2,
    CLOTURE: 3,
};

// Classes écrites en entier pour que Tailwind les détecte
export const couleursStatut = {
    OUVERT: "bg-secondary/15 text-primary",
    EN_COURS: "bg-secondary/15 text-primary",
    EN_ATTENTE_CLIENT: "bg-warning-container text-on-warning-container",
    RESOLU: "bg-success-container text-on-success-container",
    CLOTURE: "bg-surface-container text-on-surface-variant",
};

export const libellesAction = {
    CREATION: "Ticket créé",
    CHANGEMENT_STATUT: "Changement de statut",
    AFFECTATION: "Ticket pris en charge",
    COMMENTAIRE: "Commentaire ajouté",
    CONFIRMATION_CLIENT: "Résolution confirmée",
};

export const libellesIntervention = {
    PLANIFIEE: "Planifiée",
    EN_COURS: "En cours",
    EN_ATTENTE: "En attente",
    TERMINEE: "Terminée",
    ANNULEE: "Annulée",
};


// Couleur de l'icône d'une notification selon son ton
export const tonsNotification = {
    normal: "bg-secondary/15 text-primary",
    warning: "bg-warning/15 text-on-warning-container",
    success: "bg-success/15 text-on-success-container",
};