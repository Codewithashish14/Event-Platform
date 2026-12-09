import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";

// Pages inside this route need a login. Visitors without one go to /login.
// (The real protection is on the server. This only gives a nicer experience.)
const ProtectedRoute = () => {
    const token = useSelector((store) => store.auth.token);

    return token ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
