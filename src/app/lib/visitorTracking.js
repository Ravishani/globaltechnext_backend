const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getToken = () => {
    if (typeof window === "undefined") return "";

    return (
        localStorage.getItem("token") ||
        localStorage.getItem("adminToken") ||
        localStorage.getItem("authToken") ||
        ""
    );
};

const request = async (endpoint, options = {}) => {
    const token = getToken();

    const response = await fetch(
        `${API_URL}/api/visitors${endpoint}`,
        {
            ...options,
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers,
            },
        }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
};

export const visitorApi = {
    analytics: (days = 30) =>
        request(`/analytics?days=${days}`),

    logs: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request(`/logs${query ? `?${query}` : ""}`);
    },

    delete: (id) =>
        request(`/${id}`, {
            method: "DELETE",
        }),
};