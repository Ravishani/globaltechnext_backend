
const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export function getImageUrl(image) {
    if (!image || typeof image !== "string") {
        return "";
    }

    if (/^(https?:\/\/|data:)/i.test(image)) {
        return image;
    }

    return `${API_URL}/${image.replace(/^\/+/, "")}`;
}

export async function getServices() {
    try {
        const response = await fetch(`${API_URL}/api/services`, {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            next: {
                revalidate: 300,
            },
        });

        if (!response.ok) {
            throw new Error(
                `Unable to fetch services: ${response.status}`
            );
        }

        const result = await response.json();

        const services = Array.isArray(result)
            ? result
            : Array.isArray(result?.services)
                ? result.services
                : Array.isArray(result?.data)
                    ? result.data
                    : Array.isArray(result?.data?.services)
                        ? result.data.services
                        : [];

        return services
            .filter(
                (service) =>
                    service &&
                    (
                        service.status === "active" ||
                        service.status === true
                    )
            )
            .sort(
                (a, b) =>
                    Number(a.sortOrder || 0) -
                    Number(b.sortOrder || 0)
            );
    } catch (error) {
        console.error("Services API Error:", error);
        return [];
    }
}

export async function getServiceBySlug(slug) {
    if (!slug) return null;

    const services = await getServices();

    return (
        services.find(
            (service) =>
                String(service.slug || "").toLowerCase() ===
                String(slug).toLowerCase()
        ) || null
    );
}
