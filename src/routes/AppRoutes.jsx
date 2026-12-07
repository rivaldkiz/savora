import { Routes, Route } from "react-router";

import Accueil from "../pages/Accueil.jsx";
import LoginPage from "../pages/LoginPage.jsx";
// import Dashboard from "../pages/Dashboard";
import RegisterPage from "../pages/RegisterPage";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Accueil />} />
            <Route path="/inscription" element={<RegisterPage />} />
            <Route path="/connexion" element={<LoginPage />} />
            {/* <Route path="/dashboard" element={<Dashboard />} /> */}
        </Routes>
    );
}

export default AppRoutes;