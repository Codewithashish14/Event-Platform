import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Outlet, Navigate } from "react-router";
import { Provider, useSelector } from "react-redux";
import appStore from "./utils/appStore";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import CreateEvent from "./components/CreateEvent";
import EventManage from "./components/EventManage";
import EventOverview from "./components/EventOverview";
import EventDetails from "./components/EventDetails";
import LandingPageEditor from "./components/LandingPageEditor";
import FormBuilder from "./components/FormBuilder";
import TicketSettings from "./components/TicketSettings";
import Participants from "./components/Participants";
import EventPreview from "./components/EventPreview";
import PublicEvent from "./components/PublicEvent";
import RegistrationConfirmation from "./components/RegistrationConfirmation";
import AdminLogin from "./components/AdminLogin";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import AdminDashboard from "./components/AdminDashboard";
import Error from "./components/Error";

// Page layout used by all organizer pages: header on top, content below
const MainLayout = () => {
    return (
        <div>
            <Header />
            <main className="max-w-6xl mx-auto p-4">
                <Outlet />
            </main>
        </div>
    );
};

// "/" sends visitors to the right place
const Home = () => {
    const token = useSelector((store) => store.auth.token);
    return <Navigate to={token ? "/dashboard" : "/login"} replace />;
};

const appRouter = createBrowserRouter([
    { path: "/", element: <Home />, errorElement: <Error /> },

    // Public pages (no header, no login)
    { path: "/event/:slug", element: <PublicEvent />, errorElement: <Error /> },
    { path: "/event/:slug/confirmation/:code", element: <RegistrationConfirmation />, errorElement: <Error /> },

    // Organizer pages
    {
        element: <MainLayout />,
        errorElement: <Error />,
        children: [
            { path: "/login", element: <Login /> },
            { path: "/signup", element: <Signup /> },
            {
                element: <ProtectedRoute />,
                children: [
                    { path: "/dashboard", element: <Dashboard /> },
                    { path: "/events/new", element: <CreateEvent /> },
                    {
                        path: "/events/:eventId",
                        element: <EventManage />,
                        children: [
                            { index: true, element: <EventOverview /> },
                            { path: "details", element: <EventDetails /> },
                            { path: "landing-page", element: <LandingPageEditor /> },
                            { path: "form", element: <FormBuilder /> },
                            { path: "tickets", element: <TicketSettings /> },
                            { path: "participants", element: <Participants /> },
                        ],
                    },
                ],
            },
        ],
    },

    // Platform admin (separate login, no organizer header)
    { path: "/admin/login", element: <AdminLogin />, errorElement: <Error /> },
    {
        element: <AdminProtectedRoute />,
        errorElement: <Error />,
        children: [{ path: "/admin", element: <AdminDashboard /> }],
    },

    // Full-screen preview (no header)
    {
        element: <ProtectedRoute />,
        errorElement: <Error />,
        children: [{ path: "/events/:eventId/preview", element: <EventPreview /> }],
    },

    // Any other address
    { path: "*", element: <Error />, errorElement: <Error /> },
]);

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
    <Provider store={appStore}>
        <RouterProvider router={appRouter} />
    </Provider>
);
