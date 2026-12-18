import {
    libellesIntervention,
    libellesPriorite,
    libellesRole,
    libellesStatutEquipe,
} from "./constantes";

/**
 * phraseAudit
 * Transforme une ligne du journal d'audit en phrase lisible : { icone, texte }.
 * `d` est le contenu JSON enregistré avec l'action (peut être absent).
 */
export function phraseAudit(action, d) {
    const v = d || {};
    const minuscule = (texte) => (texte || "").toLowerCase();

    switch (action) {
        case "TICKET_CREE":
            return { icone: "confirmation_number", texte: `Ticket ${v.reference || ""} ouvert` };
        case "TICKET_AFFECTE":
            return { icone: "assignment_ind", texte: `Ticket ${v.reference || ""} affecté à ${v.membre_nom || "un membre"}` };
        case "TICKET_STATUT":
            return {
                icone: "sync",
                texte: `Ticket ${v.reference || ""} : ${libellesStatutEquipe[v.nouveau_statut] || "statut modifié"}`,
            };
        case "TICKET_PRIORITE":
            return {
                icone: "flag",
                texte: `Ticket ${v.reference || ""} : priorité ${minuscule(libellesPriorite[v.nouvelle_priorite])}`,
            };
        case "TICKET_COMMENTE":
            return { icone: "chat", texte: `Message sur le ticket ${v.reference || ""}` };
        case "TICKET_CLOTURE":
            return { icone: "task_alt", texte: `Ticket ${v.reference || ""} clôturé` };
        case "INTERVENTION_CREEE":
            return { icone: "event", texte: `Intervention « ${v.type || ""} » planifiée sur ${v.ticket || ""}` };
        case "INTERVENTION_MODIFIEE":
            return { icone: "edit_calendar", texte: `Intervention « ${v.type || ""} » modifiée (${v.ticket || ""})` };
        case "INTERVENTION_STATUT":
            return {
                icone: "build",
                texte: `Intervention « ${v.type || ""} » ${minuscule(libellesIntervention[v.nouveau_statut])}`,
            };
        case "MEMBRE_AJOUTE":
            return { icone: "person_add", texte: `${v.nom || "Un membre"} ajouté(e) à l'équipe` };
        case "MEMBRE_ROLE":
            return { icone: "manage_accounts", texte: `Rôle modifié : ${libellesRole[v.nouveau_role] || ""}` };
        case "MEMBRE_DESACTIVE":
            return { icone: "person_off", texte: "Un membre a été désactivé" };
        case "MEMBRE_REACTIVE":
            return { icone: "person", texte: "Un membre a été réactivé" };
        case "ENTREPRISE_CREEE":
            return { icone: "business", texte: "Entreprise créée" };
        case "ABONNEMENT_CREE":
            return { icone: "workspace_premium", texte: `Souscription au plan ${v.plan || ""}` };
        case "ABONNEMENT_ACTIVE":
            return { icone: "workspace_premium", texte: `Plan ${v.plan || ""} activé` };
        case "ABONNEMENT_EXPIRE":
            return { icone: "event_busy", texte: "Abonnement expiré" };
        case "ABONNEMENT_RENOUVELE":
            return { icone: "autorenew", texte: "Plan gratuit renouvelé" };
        case "PAIEMENT_REUSSI":
            return { icone: "payments", texte: `Paiement confirmé (${v.plan || ""})` };
        case "PAIEMENT_ECHOUE":
            return { icone: "payments", texte: `Paiement échoué (${v.plan || ""})` };
        case "PAIEMENT_ANNULE":
            return { icone: "payments", texte: `Paiement annulé (${v.plan || ""})` };
        case "PAIEMENT_REJETE":
            return { icone: "gpp_bad", texte: `Paiement rejeté (${v.plan || ""})` };
        case "PRODUIT_CREE":
            return { icone: "inventory_2", texte: `Produit « ${v.nom || v.reference || ""} » ajouté au catalogue` };
        case "PRODUIT_MODIFIE":
            return { icone: "edit", texte: `Produit « ${v.nom || v.reference || ""} » modifié` };
        case "PRODUIT_DESACTIVE":
            return { icone: "block", texte: `Produit ${v.reference || ""} désactivé` };
        case "PRODUIT_REACTIVE":
            return { icone: "inventory_2", texte: `Produit ${v.reference || ""} réactivé` };
        case "ACQUISITION_CREEE":
            return { icone: "receipt_long", texte: `Vente enregistrée${v.facture ? ` (facture ${v.facture})` : ""} : ${v.biens || 0} bien(s)` };
        case "ACQUISITION_RATTACHEE":
            return { icone: "link", texte: "Vente rattachée au compte du client" };
        case "ENTREPRISE_SUSPENDUE":
            return { icone: "block", texte: `Entreprise « ${v.nom || ""} » suspendue` };
        case "ENTREPRISE_REACTIVEE":
            return { icone: "check_circle", texte: `Entreprise « ${v.nom || ""} » réactivée` };
        case "PLAN_CREE":
            return { icone: "workspace_premium", texte: `Plan « ${v.nom || v.code || ""} » créé` };
        case "PLAN_MODIFIE":
            return { icone: "edit", texte: `Plan « ${v.nom || v.code || ""} » modifié` };
        case "PLAN_ACTIVE":
            return { icone: "workspace_premium", texte: `Plan ${v.code || ""} activé` };
        case "PLAN_DESACTIVE":
            return { icone: "block", texte: `Plan ${v.code || ""} désactivé` };
        case "UTILISATEUR_DESACTIVE":
            return { icone: "person_off", texte: `Compte ${v.email || ""} désactivé` };
        case "UTILISATEUR_REACTIVE":
            return { icone: "person", texte: `Compte ${v.email || ""} réactivé` };
        case "TICKET_RESOLUTION_REFUSEE":
            return { icone: "undo", texte: `Résolution du ticket ${v.reference || ""} refusée` };
        case "TICKET_CLOTURE_AUTO":
            return { icone: "task_alt", texte: "Ticket clôturé automatiquement" };
        case "TICKET_CATEGORIE":
            return { icone: "label", texte: `Ticket ${v.reference || ""} : catégorie modifiée` };
        default:
            return { icone: "history", texte: action };
    }
}