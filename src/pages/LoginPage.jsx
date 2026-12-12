import { useNavigate } from "react-router";
import BrandPanel from "../components/BrandPanel";
import LoginForm from "../components/LoginForm";

export default function LoginPage() {
    const navigate = useNavigate();

    function apresConnexion(data) {
        console.log(data); // { user, memberships } : à utiliser pour la redirection
        navigate("/dashboard");
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
            <BrandPanel />
            <LoginForm onSucces={apresConnexion} />
        </div>
    );
}