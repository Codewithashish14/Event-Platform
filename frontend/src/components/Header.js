import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../utils/authSlice";
import { imageUrl } from "../utils/formatters";

const Header = () => {
    const { token, organization } = useSelector((store) => store.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logoutUser());
        navigate("/login");
    };

    return (
        <header className="bg-white shadow-sm">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 p-4">
                <Link to="/" className="text-xl font-bold text-indigo-600">
                    EventPlatform
                </Link>

                <nav className="flex flex-wrap items-center gap-4 text-sm">
                    {token ? (
                        <>
                            <Link to="/dashboard">Dashboard</Link>
                            <Link to="/events/new">Create Event</Link>
                            <span className="flex items-center gap-2 font-medium">
                                {organization?.logoUrl && (
                                    <img src={imageUrl(organization.logoUrl)} alt="" className="w-7 h-7 rounded-full object-cover" />
                                )}
                                {organization?.name}
                            </span>
                            <button className="px-3 py-1 border border-gray-300 rounded-lg cursor-pointer" onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Login</Link>
                            <Link to="/signup">Sign Up</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;
