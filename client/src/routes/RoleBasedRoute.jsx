import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

const RoleBasedRoute = ({ role, children }) => {
    const { user, role: userRole } = useAuth();
    return user && userRole === role ? children : <Navigate to="/" />;
};

export default RoleBasedRoute;
