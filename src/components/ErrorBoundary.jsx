import { Component } from "react";

/**
 * ErrorBoundary
 * Attrape les erreurs de rendu des composants enfants et affiche
 * un écran de secours à la place d'une page blanche.
 * Props :
 *  - fallback : fonction ({ error, reessayer }) qui retourne l'écran d'erreur
 *  - resetKey : quand cette valeur change (ex. l'URL), l'erreur est effacée
 */
export default class ErrorBoundary extends Component {
    state = { error: null };

    // Appelée quand un enfant plante : on mémorise l'erreur
    static getDerivedStateFromError(error) {
        return { error };
    }

    // Pour journaliser l'erreur (plus tard : l'envoyer à un service de suivi)
    componentDidCatch(error, info) {
        console.error("Erreur attrapée par ErrorBoundary :", error, info.componentStack);
    }

    // Si l'utilisateur change de page, on retente l'affichage
    componentDidUpdate(prevProps) {
        if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
            this.setState({ error: null });
        }
    }

    reessayer = () => this.setState({ error: null });

    render() {
        if (this.state.error) {
            return this.props.fallback({ error: this.state.error, reessayer: this.reessayer });
        }
        return this.props.children;
    }
}