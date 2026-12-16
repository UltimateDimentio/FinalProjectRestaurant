import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import API_URL from "../services/api";

function Logout() {
    const { setUser } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await fetch(`${API_URL}/logout`, { method: "POST", credentials: "include" });
        setUser(null);
        navigate("/signin");
    }

    return <button onClick={handleLogout}>Logout</button>;
}

export default Logout;