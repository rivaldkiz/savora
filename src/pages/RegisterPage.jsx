import BrandPanel from "../components/BrandPanel";
import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
            <BrandPanel />
            <RegisterForm onSucces={() => (window.location.href = "/connexion")} />
        </div>
    );
}