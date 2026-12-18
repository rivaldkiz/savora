import { useNavigate } from "react-router";
import BrandPanel from "../components/BrandPanel";
import LoginForm from "../components/LoginForm";

export default function LoginPage() {
    const navigate = useNavigate();

    function apresConnexion(data) {
        const admin = data.memberships.some((m) => m.role === "ADMIN_GENERAL");
        navigate(admin ? "/admin" : "/dashboard");
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
            <BrandPanel />
            <LoginForm onSucces={apresConnexion} />
        </div>
    );
}