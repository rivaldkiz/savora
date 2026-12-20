import { dateCourte, dateHeure, ilYa, initiales } from "./format";
import { etapeDuStatut } from "./constantes";

/**
 * adapters
 * Convertissent les réponses de l'API Drogon vers la forme attendue par les composants.
 */

export const typesGarantie = {
    CONSTRUCTEUR: "Garantie constructeur",
    COMMERCIALE: "Garantie commerciale",
    LEGALE: "Garantie légale",
    VENDEUR: "Garantie du vendeur",
};

// Garantie de l'API -> { etat: success | warning | error, texte }
export function resumeGarantie(g) {
    const etat = g.etat === "expiree" ? "error" : g.etat === "bientot" ? "warning" : "success";
    const texte =
        g.etat === "expiree"
            ? `Expirée depuis le ${dateCourte(g.date_fin)}`
            : g.etat === "bientot"
                ? `Expire le ${dateCourte(g.date_fin)} · plus que ${g.jours_restants} jours`
                : `Il reste ${g.jours_restants} jours de garantie`;
    return { etat, texte };
}

// Bien de l'API (liste) -> props de BienCard
export function versCarteBien(b) {
    const g = b.garantie;
    const description =
        `Vendu par ${b.entreprise} · acheté le ${dateCourte(b.date_achat)}` +
        (b.facture ? ` · facture ${b.facture}` : "");

    let garantie;
    if (!g) {
        garantie = {
            type: "Aucune garantie",
            periode: "—",
            progression: 0,
            etat: "warning",
            texte: "Aucune garantie enregistrée pour ce bien",
            couverture: "",
        };
    } else {
        const { etat, texte } = resumeGarantie(g);
        garantie = {
            type: typesGarantie[g.type] || g.type,
            periode: `${dateCourte(g.date_debut)} → ${dateCourte(g.date_fin)}`,
            progression: g.progression,
            etat,
            texte,
            couverture: g.couverture,
        };
    }

    return { id: b.id, nom: b.nom, reference: b.reference, description, garantie };
}

const typesNotification = {
    TICKET: { icone: "confirmation_number", ton: "normal" },
    TICKET_RESOLU: { icone: "check_circle", ton: "success" },
    INTERVENTION: { icone: "event", ton: "normal" },
    GARANTIE: { icone: "schedule", ton: "warning" },
    BIEN: { icone: "inventory_2", ton: "normal" },
    ENTREPRISE: { icone: "business", ton: "normal" },
    SYSTEME: { icone: "info", ton: "normal" },
    ABONNEMENT: { icone: "workspace_premium", ton: "warning" },
};

// Notification de l'API -> props de NotificationsPanel et de la page Notifications
export function versNotification(n) {
    const type = typesNotification[n.type] || typesNotification.SYSTEME;
    return {
        id: n.id,
        icone: type.icone,
        ton: type.ton,
        titre: n.titre,
        message: n.message,
        temps: ilYa(n.created_at),
        lue: n.lue,
        lien: n.lien,
    };
}

// Ticket de l'API (liste) -> props de TicketCard
export function versCarteTicket(t) {
    return {
        id: t.id,
        reference: t.reference,
        categorie: t.categorie,
        temps: ilYa(t.created_at),
        titre: t.titre,
        bien: t.bien_nom ? `${t.bien_nom} · ${t.entreprise_nom}` : t.entreprise_nom,
        etape: etapeDuStatut[t.statut] ?? 0,
        agent: t.agent_nom ? { initiales: initiales(t.agent_nom), nom: t.agent_nom } : null,
        agent_photo: t.agent_photo ?? null,
        intervention: t.prochaine_intervention ? `Intervention prévue le ${dateHeure(t.prochaine_intervention)}` : null,
        action:
            t.statut === "RESOLU"
                ? { texte: "Confirmer la résolution", chemin: `/mes-tickets/${t.id}` }
                : null,
        note: `Priorité ${t.priorite.toLowerCase()}`,
    };
}


