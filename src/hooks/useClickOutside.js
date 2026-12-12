import { useEffect } from "react";

/**
 * useClickOutside
 * Appelle onOutside quand on clique en dehors de l'élément ref (ferme les menus).
 */
export default function useClickOutside(ref, onOutside) {
    useEffect(() => {
        function handle(e) {
            if (ref.current && !ref.current.contains(e.target)) onOutside();
        }
        document.addEventListener("mousedown", handle);
        return () => document.removeEventListener("mousedown", handle);
    }, [ref, onOutside]);
}