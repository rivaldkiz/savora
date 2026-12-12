import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";

/**
 * useApi
 * Charge une URL au montage du composant.
 * Retourne { data, chargement, erreur, recharger }
 */
export default function useApi(url) {
    const [data, setData] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");

    const charger = useCallback(() => {
        setChargement(true);
        api(url)
            .then((d) => {
                setData(d);
                setErreur("");
            })
            .catch((e) => setErreur(e.message))
            .finally(() => setChargement(false));
    }, [url]);

    useEffect(() => {
        charger();
    }, [charger]);

    return { data, chargement, erreur, recharger: charger };
}