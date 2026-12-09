import { useState, useEffect } from "react";
import { apiRequest } from "./api";

// Custom hook: loads data from the API when the component opens (or when the path changes).
// const { data, loading, error, reload } = useFetch("/api/dashboard");
const useFetch = (path) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        let ignore = false; // true when the component closed before the answer came back

        setLoading(true);
        setError("");

        apiRequest(path)
            .then((result) => {
                if (!ignore) setData(result);
            })
            .catch((err) => {
                if (!ignore) setError(err.message);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [path, reloadCount]);

    const reload = () => setReloadCount((count) => count + 1);

    return { data, loading, error, reload };
};

export default useFetch;
