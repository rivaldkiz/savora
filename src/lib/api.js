/**
 * api
 * Appel JSON vers Drogon. Retourne les données, ou lève une Error
 * (error.status = code HTTP, error.data = corps de la réponse).
 */

export async function api(url, options = {}) {
    const reponse = await fetch(url, {
        credentials: "include",
        headers: { "content-type": "application/json" },
        ...options
    });
    const data = await reponse.json().catch(() => ({}));

    if (!reponse.ok) {
        const erreur = new Error(data.message || "Une erreur est survenue.");
        erreur.status = reponse.status;
        erreur.data = data;
        throw erreur;
    }
    return data;
}