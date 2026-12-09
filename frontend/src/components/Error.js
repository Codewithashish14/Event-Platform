import { Link, useRouteError } from "react-router";

// Shown by the router when a page does not exist or crashes
const Error = () => {
    const err = useRouteError();
    console.error(err);

    return (
        <div className="text-center p-10">
            <h1 className="text-3xl font-bold">Oops!</h1>
            <h2 className="text-lg mt-2">Something went wrong.</h2>
            {err?.status && (
                <h3 className="mt-2">
                    {err.status} : {err.statusText}
                </h3>
            )}
            {err?.message && <p className="mt-2 text-gray-500">{err.message}</p>}
            <Link to="/" className="inline-block mt-4 text-indigo-600 underline">
                Go to home page
            </Link>
        </div>
    );
};

export default Error;
