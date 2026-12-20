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
    CHANGEMENT_PRIORITE: "Priorité modifiée",
    NOTE_INTERNE: "Note interne ajoutée",
    INTERVENTION_PLANIFIEE: "Intervention planifiée",
    INTERVENTION_MODIFIEE: "Intervention modifiée",
    INTERVENTION_STATUT: "Intervention mise à jour",
    CHANGEMENT_CATEGORIE: "Catégorie modifiée",
    CLOTURE_EQUIPE: "Ticket clôturé",
    CLOTURE_AUTO: "Clôture automatique",
    RESOLUTION_REFUSEE: "Résolution refusée",
};

export const libellesIntervention = {
    PLANIFIEE: "Planifiée",
    EN_COURS: "En cours",
    TERMINEE: "Terminée",
    ANNULEE: "Annulée",
};

export const couleursIntervention = {
    PLANIFIEE: "bg-secondary/15 text-primary",
    EN_COURS: "bg-warning-container text-on-warning-container",
    TERMINEE: "bg-success-container text-on-success-container",
    ANNULEE: "bg-surface-container text-on-surface-variant",
};

export const typesIntervention = [
    "Diagnostic",
    "Réparation",
    "Remplacement",
    "Intervention sur site",
    "Maintenance",
];


// Couleur de l'icône d'une notification selon son ton
export const tonsNotification = {
    normal: "bg-secondary/15 text-primary",
    warning: "bg-warning/15 text-on-warning-container",
    success: "bg-success/15 text-on-success-container",
};


// Libellés d'un statut côté équipe de l'entreprise
export const libellesStatutEquipe = {
    OUVERT: "Ouvert",
    EN_COURS: "En cours",
    EN_ATTENTE_CLIENT: "En attente du client",
    RESOLU: "Résolu",
    CLOTURE: "Clôturé",
};

export const libellesRole = {
    ADMIN_ENTREPRISE: "Administrateur",
    AGENT_SAV: "Agent SAV",
    TECHNICIEN: "Technicien",
    ADMIN_GENERAL: "Administrateur général",
};

export const libellesPriorite = { BASSE: "Basse", NORMALE: "Normale", HAUTE: "Haute", URGENTE: "Urgente" };

export const couleursPriorite = {
    BASSE: "bg-surface-container text-on-surface-variant",
    NORMALE: "bg-secondary/15 text-primary",
    HAUTE: "bg-warning-container text-on-warning-container",
    URGENTE: "bg-error-container text-on-error-container",
};

// Statuts que l'équipe peut choisir depuis un statut donné (comme dans le serveur)
export const transitionsStatut = {
    OUVERT: ["EN_COURS"],
    EN_COURS: ["EN_ATTENTE_CLIENT", "RESOLU"],
    EN_ATTENTE_CLIENT: ["EN_COURS", "RESOLU"],
    RESOLU: ["EN_COURS"],
    CLOTURE: [],
};

export const libellesBoutonStatut = {
    EN_COURS: "Passer en cours",
    EN_ATTENTE_CLIENT: "Attendre le client",
    RESOLU: "Marquer comme résolu",
};

// Menu du dashboard client
export const liensClient = [
    { chemin: "/dashboard", icone: "home", texte: "Accueil" },
    { chemin: "/mes-biens", icone: "inventory_2", texte: "Mes biens" },
    { chemin: "/mes-tickets", icone: "confirmation_number", texte: "Mes tickets" },
    { chemin: "/notifications", icone: "notifications", texte: "Notifications" },
    { chemin: "/profil", icone: "person", texte: "Profil" },
];

// Menu de l'espace entreprise selon le rôle
export function liensEntreprise(entrepriseId, role) {
    const base = `/entreprise/${entrepriseId}`;
    const estTechnicien = role === "TECHNICIEN";
    const liens = [
        { chemin: base, icone: "dashboard", texte: "Tableau de bord", fin: true },
        { chemin: `${base}/tickets`, icone: "confirmation_number", texte: estTechnicien ? "Mes tickets" : "Tickets" },
        { chemin: `${base}/interventions`, icone: "build", texte: estTechnicien ? "Mes interventions" : "Interventions" },
    ];
    if (role === "ADMIN_ENTREPRISE") {
        liens.push({ chemin: `${base}/produits`, icone: "inventory_2", texte: "Produits" });
        liens.push({ chemin: `${base}/ventes`, icone: "receipt_long", texte: "Ventes" });
        liens.push({ chemin: `${base}/membres`, icone: "group", texte: "Membres" });
        liens.push({ chemin: `${base}/abonnement`, icone: "workspace_premium", texte: "Abonnement" });
        liens.push({ chemin: `${base}/parametres`, icone: "settings", texte: "Paramètres" });
    }
    liens.push({ chemin: `${base}/notifications`, icone: "notifications", texte: "Notifications" });
    return liens;
}

export const couleursMembre = {
    ACTIF: "bg-success-container text-on-success-container",
    INACTIF: "bg-surface-container text-on-surface-variant",
};

export const libellesStatutMembre = { ACTIF: "Actif", INACTIF: "Désactivé" };

export const libellesModePaiement = {
    ORANGE_MONEY: "Orange Money",
    MTN_MOMO: "MTN Mobile Money",
};

export const libellesPaiement = {
    EN_ATTENTE: "En attente",
    REUSSI: "Réussi",
    ECHOUE: "Échoué",
    ANNULE: "Annulé",
    REMBOURSE: "Remboursé",
};

export const couleursPaiement = {
    EN_ATTENTE: "bg-warning-container text-on-warning-container",
    REUSSI: "bg-success-container text-on-success-container",
    ECHOUE: "bg-error-container text-on-error-container",
    ANNULE: "bg-surface-container text-on-surface-variant",
    REMBOURSE: "bg-surface-container text-on-surface-variant",
};

// Scénarios de test du simulateur (proposés seulement si la simulation est active)
export const scenariosPaiement = [
    { valeur: "SUCCES", libelle: "Paiement réussi" },
    { valeur: "ECHEC", libelle: "Paiement refusé (solde insuffisant)" },
    { valeur: "ANNULE", libelle: "Paiement annulé" },
    { valeur: "MONTANT_INCORRECT", libelle: "Réponse avec un montant incorrect (contrôle serveur)" },
];

// Menu de l'espace d'administration de la plateforme
export const liensAdmin = [
    { chemin: "/admin", icone: "dashboard", texte: "Tableau de bord", fin: true },
    { chemin: "/admin/entreprises", icone: "business", texte: "Entreprises" },
    { chemin: "/admin/plans", icone: "workspace_premium", texte: "Plans" },
    { chemin: "/admin/paiements", icone: "payments", texte: "Paiements" },
    { chemin: "/admin/utilisateurs", icone: "group", texte: "Utilisateurs" },
    { chemin: "/admin/audit", icone: "history", texte: "Journal d'audit" },
    { chemin: "/admin/notifications", icone: "notifications", texte: "Notifications" },
];