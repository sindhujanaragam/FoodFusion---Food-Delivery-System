const BACKEND_URL = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
    ? "http://localhost:8082"
    : "https://foodfusion-food-delivery-system.onrender.com";
const API_BASE_URL = BACKEND_URL + "/api";

// ==============================
// COMMON API REQUEST FUNCTION
// ==============================

async function apiRequest(endpoint, options = {}) {

    try {

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,

                headers: {
                    "Content-Type": "application/json",
                    ...(options.headers || {})
                }
            }
        );

        const data =
            await response
                .json()
                .catch(() => null);

        if (!response.ok) {

            throw new Error(
                data?.message ||
                "Something went wrong."
            );
        }

        return data;

    } catch (error) {

        console.error(
            "API Error:",
            error
        );

        throw error;
    }
}


// ==============================
// GET
// ==============================

async function apiGet(endpoint) {

    return apiRequest(
        endpoint,
        {
            method: "GET"
        }
    );
}


// ==============================
// POST
// ==============================

async function apiPost(
    endpoint,
    data
) {

    return apiRequest(
        endpoint,
        {
            method: "POST",
            body: JSON.stringify(data)
        }
    );
}


// ==============================
// PUT
// ==============================

async function apiPut(
    endpoint,
    data
) {

    return apiRequest(
        endpoint,
        {
            method: "PUT",
            body: JSON.stringify(data)
        }
    );
}


// ==============================
// DELETE
// ==============================

async function apiDelete(
    endpoint
) {

    return apiRequest(
        endpoint,
        {
            method: "DELETE"
        }
    );
}
