/**
 * api
 * Appels vers Drogon. Retournent les données, ou lèvent une Error
 * (error.status = code HTTP, error.data = corps de la réponse).
 */
async function lire(reponse) {
    const data = await reponse.json().catch(() => ({}));
    if (!reponse.ok) {
        const erreur = new Error(data.message || "Une erreur est survenue.");
        erreur.status = reponse.status;
        erreur.data = data;
        throw erreur;
    }
    return data;
}

export async function api(url, options = {}) {
    return lire(
        await fetch(url, {
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            ...options,
        })
    );
}

// Envoi d'une image (champ « fichier »)
export async function apiFichier(url, fichier) {
    const corps = new FormData();
    corps.append("fichier", fichier);
    return lire(await fetch(url, { method: "POST", credentials: "include", body: corps }));
}