import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";

// Admin pages need the admin login (separate from organization login)
const AdminProtectedRoute = () => {
    const token = useSelector((store) => store.admin.token);

    return token ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

export default AdminProtectedRoute;
