// "2026-03-12" ou "2026-03-12 10:00:00" -> "12 mars 2026"
export function dateLongue(sql) {
    return new Date(sql.slice(0, 10) + "T00:00:00").toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

// -> "12 mars 2026" en plus court : "12 déc. 2026"
export function dateCourte(sql) {
    return new Date(sql.slice(0, 10) + "T00:00:00").toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

// "2026-12-10 01:13:43" -> "il y a 2 h"
export function ilYa(sql) {
    const date = new Date(sql.replace(" ", "T"));
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return "à l'instant";
    if (minutes < 60) return `il y a ${minutes} min`;
    const heures = Math.floor(minutes / 60);
    if (heures < 24) return `il y a ${heures} h`;
    const jours = Math.floor(heures / 24);
    return jours === 1 ? "hier" : `il y a ${jours} jours`;
}


// "Aïcha Mbarga" -> "AM"
export function initiales(nom) {
    return nom
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((mot) => mot[0].toUpperCase())
        .join("");
}

// "2026-12-12 10:00:00" -> "12 déc. à 10 h"
export function dateHeure(sql) {
    const d = new Date(sql.replace(" ", "T"));
    const jour = d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    const minutes = d.getMinutes();
    return `${jour} à ${d.getHours()} h${minutes ? " " + String(minutes).padStart(2, "0") : ""}`;
}

// "2026-12-15 10:00:00" -> "2026-12-15T10:00" (valeur d'un champ datetime-local)
export function versChampDateHeure(sql) {
    return sql ? sql.slice(0, 16).replace(" ", "T") : "";
}

// "2026-12-15 10:00:00" -> "mardi 15 décembre 2026"
export function jourLisible(sql) {
    const d = new Date(sql.slice(0, 10) + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// "2026-12-15 10:30:00" -> "10 h 30"
export function heureLisible(sql) {
    const d = new Date(sql.replace(" ", "T"));
    const minutes = d.getMinutes();
    return `${d.getHours()} h${minutes ? " " + String(minutes).padStart(2, "0") : ""}`;
}

// 15000 -> "15 000 FCFA"
export function montantFcfa(valeur) {
    return `${new Intl.NumberFormat("fr-FR").format(valeur)} FCFA`;
}